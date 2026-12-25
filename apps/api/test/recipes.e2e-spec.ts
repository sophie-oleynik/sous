import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/setup-app.js';

describe('Recipes (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let author: string;
  let stranger: string;

  const run = randomUUID().slice(0, 8);
  const emails = [`author-${run}@example.com`, `stranger-${run}@example.com`];
  const privateTag = `secret-${run}`;

  const http = () => request(app.getHttpServer());
  const as = (token: string) => ({ Authorization: `Bearer ${token}` });

  const pancakes = {
    title: `Pancakes ${run}`,
    servings: 4,
    prepMinutes: 10,
    cookMinutes: 15,
    ingredients: [
      { name: 'Flour', amount: 200, unit: 'g' },
      { name: 'Egg', amount: 2 },
      { name: 'Salt' },
    ],
    steps: [{ text: 'Mix.' }, { text: 'Fry.' }],
    tags: ['Breakfast', ' breakfast ', privateTag],
  };

  async function signUp(email: string): Promise<string> {
    const password = 'correct-horse-battery';
    await http().post('/api/auth/register').send({ email, password, displayName: 'T' }).expect(201);
    const res = await http().post('/api/auth/login').send({ email, password }).expect(200);
    return res.body.accessToken as string;
  }

  const create = async (token: string, body: object = pancakes) =>
    (await http().post('/api/recipes').set(as(token)).send(body).expect(201)).body;

  const list = async (token: string, query: Record<string, string | number>) =>
    (await http().get('/api/recipes').set(as(token)).query(query).expect(200)).body;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
    dataSource = app.get(DataSource);
    [author, stranger] = await Promise.all(emails.map(signUp));
  });

  afterAll(async () => {
    await dataSource.query('DELETE FROM users WHERE email = ANY($1)', [emails]);
    await dataSource.query('DELETE FROM tags WHERE name = $1', [privateTag]);
    await app.close();
  });

  it('requires authentication', async () => {
    await http().get('/api/recipes').expect(401);
    await http().get('/api/tags').expect(401);
  });

  it('creates a recipe, keeping order and normalizing tags', async () => {
    const recipe = await create(author);
    expect(recipe.ingredients).toEqual([
      { name: 'Flour', amount: 200, unit: 'g' },
      { name: 'Egg', amount: 2, unit: null },
      { name: 'Salt', amount: null, unit: null },
    ]);
    expect(recipe.steps).toEqual([{ text: 'Mix.' }, { text: 'Fry.' }]);
    expect(recipe.tags).toEqual(['breakfast', privateTag]);
    expect(recipe.isPublic).toBe(false);
  });

  it('rejects invalid input', async () => {
    const send = (body: object) => http().post('/api/recipes').set(as(author)).send(body);
    await send({ ...pancakes, ingredients: [] }).expect(400);
    await send({ ...pancakes, servings: 0 }).expect(400);
    await send({ ...pancakes, isPublic: null }).expect(400);
    await send({ ...pancakes, authorId: randomUUID() }).expect(400);
  });

  it('hides private recipes and their tags from other users', async () => {
    const { id } = await create(author);
    await http().get(`/api/recipes/${id}`).set(as(stranger)).expect(404);
    await http().delete(`/api/recipes/${id}`).set(as(stranger)).expect(404);
    const tags = await http().get('/api/tags').set(as(stranger)).expect(200);
    expect(tags.body).not.toContain(privateTag);
  });

  it('lets others read, but not change, a public recipe', async () => {
    const { id } = await create(author, { ...pancakes, isPublic: true });
    await http().get(`/api/recipes/${id}`).set(as(stranger)).expect(200);
    await http()
      .patch(`/api/recipes/${id}`)
      .set(as(stranger))
      .send({ title: 'Mine now' })
      .expect(403);
    await http().delete(`/api/recipes/${id}`).set(as(stranger)).expect(403);
  });

  it('updates only what was sent and replaces lists', async () => {
    const { id } = await create(author);
    const res = await http()
      .patch(`/api/recipes/${id}`)
      .set(as(author))
      .send({ servings: 6, steps: [{ text: 'Only step.' }] })
      .expect(200);
    expect(res.body.title).toBe(pancakes.title);
    expect(res.body.servings).toBe(6);
    expect(res.body.steps).toEqual([{ text: 'Only step.' }]);
    expect(res.body.ingredients).toHaveLength(3);
    expect(res.body.tags).toEqual(['breakfast', privateTag]);
  });

  it('deletes own recipe', async () => {
    const { id } = await create(author);
    await http().delete(`/api/recipes/${id}`).set(as(author)).expect(204);
    await http().get(`/api/recipes/${id}`).set(as(author)).expect(404);
  });

  it('searches, filters and paginates', async () => {
    const soup = await create(author, {
      ...pancakes,
      title: `Soup 100% ${run}`,
      prepMinutes: 30,
      cookMinutes: 60,
      ingredients: [{ name: 'Carrot' }],
      tags: ['dinner'],
    });

    const bySearch = await list(author, { search: `100% ${run}` });
    expect(bySearch.items.map((r: { id: string }) => r.id)).toEqual([soup.id]);

    const byIngredient = await list(author, { ingredient: 'carr' });
    expect(byIngredient.total).toBe(1);

    const byTag = await list(author, { tag: 'DINNER' });
    expect(byTag.items[0].tags).toEqual(['dinner']);

    const quick = await list(author, { maxMinutes: 30, limit: 50 });
    expect(quick.items.map((r: { id: string }) => r.id)).not.toContain(soup.id);

    const all = await list(author, { limit: 50 });
    const second = await list(author, { limit: 2, page: 2 });
    expect(second.total).toBe(all.total);
    expect(second.items.map((r: { id: string }) => r.id)).toEqual(
      all.items.slice(2, 4).map((r: { id: string }) => r.id),
    );

    // The wildcard is matched literally, and the stranger's own list is empty.
    expect((await list(author, { search: `%zzz-${run}` })).total).toBe(0);
    expect((await list(stranger, { scope: 'mine' })).total).toBe(0);
    await http().get('/api/recipes').set(as(author)).query({ limit: 500 }).expect(400);
  });

  it('saves favorites per user and hides ones that became private', async () => {
    const { id } = await create(author, { ...pancakes, isPublic: true });
    const favorite = () => http().put(`/api/recipes/${id}/favorite`).set(as(stranger));

    await favorite().expect(204);
    await favorite().expect(204);
    const saved = await list(stranger, { scope: 'favorites' });
    expect(saved.items.map((r: { id: string }) => r.id)).toEqual([id]);
    expect(saved.items[0].isFavorite).toBe(true);
    const own = await http().get(`/api/recipes/${id}`).set(as(author)).expect(200);
    expect(own.body.isFavorite).toBe(false);

    await http().patch(`/api/recipes/${id}`).set(as(author)).send({ isPublic: false }).expect(200);
    expect((await list(stranger, { scope: 'favorites' })).total).toBe(0);
    await favorite().expect(404);

    await http().delete(`/api/recipes/${id}/favorite`).set(as(stranger)).expect(204);
  });
});
