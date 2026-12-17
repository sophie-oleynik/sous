import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/setup-app.js';

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  const email = `e2e-${randomUUID()}@example.com`;
  const password = 'correct-horse-battery';

  const http = () => request(app.getHttpServer());
  const refreshCookie = (res: request.Response) =>
    (res.headers['set-cookie'] as unknown as string[] | undefined)?.find((c) =>
      c.startsWith('refresh_token='),
    );

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
    dataSource = app.get(DataSource);
    await dataSource.runMigrations();
  });

  afterAll(async () => {
    await dataSource.query('DELETE FROM users WHERE email = $1', [email]);
    await app.close();
  });

  it('registers a user without leaking the password hash', async () => {
    const res = await http()
      .post('/api/auth/register')
      .send({ email, password, displayName: 'E2E' })
      .expect(201);
    expect(res.body).toEqual({ id: expect.any(String), email, displayName: 'E2E' });
  });

  it('rejects a duplicate email (case-insensitive)', async () => {
    await http()
      .post('/api/auth/register')
      .send({ email: email.toUpperCase(), password, displayName: 'Dup' })
      .expect(409);
  });

  it('rejects invalid input', async () => {
    await http()
      .post('/api/auth/register')
      .send({ email: 'nope', password: 'short', displayName: '' })
      .expect(400);
  });

  it('rejects a wrong password', async () => {
    await http().post('/api/auth/login').send({ email, password: 'wrong-password' }).expect(401);
  });

  it('protects /users/me', async () => {
    await http().get('/api/users/me').expect(401);
    await http().get('/api/users/me').set('Authorization', 'Bearer garbage').expect(401);
  });

  it('logs in, rotates the refresh token and detects reuse', async () => {
    const login = await http().post('/api/auth/login').send({ email, password }).expect(200);
    expect(login.body.user.email).toBe(email);

    const me = await http()
      .get('/api/users/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200);
    expect(me.body.email).toBe(email);

    const cookie1 = refreshCookie(login)!;
    expect(cookie1).toMatch(/HttpOnly/i);

    const refreshed = await http().post('/api/auth/refresh').set('Cookie', cookie1).expect(200);
    const cookie2 = refreshCookie(refreshed)!;
    expect(cookie2.split(';')[0]).not.toBe(cookie1.split(';')[0]);

    // The old token was rotated away; presenting it again revokes the whole family.
    await http().post('/api/auth/refresh').set('Cookie', cookie1).expect(401);
    await http().post('/api/auth/refresh').set('Cookie', cookie2).expect(401);
  });

  it('logout revokes the refresh token', async () => {
    const login = await http().post('/api/auth/login').send({ email, password }).expect(200);
    const cookie = refreshCookie(login)!;

    await http().post('/api/auth/logout').set('Cookie', cookie).expect(204);
    await http().post('/api/auth/refresh').set('Cookie', cookie).expect(401);
  });

  it('refresh without a cookie is unauthorized', async () => {
    await http().post('/api/auth/refresh').expect(401);
  });
});
