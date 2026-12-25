import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module.js';
import { setupApp } from '../src/setup-app.js';

interface Item {
  id: string;
  name: string;
  amount: number | null;
  checked: boolean;
}

describe('Shopping list (e2e)', () => {
  let app: INestApplication;
  let owner: string;
  let stranger: string;
  let recipeId: string;

  const run = randomUUID().slice(0, 8);
  const emails = [`shopper-${run}@example.com`, `other-${run}@example.com`];
  const http = () => request(app.getHttpServer());
  const as = (token: string) => ({ Authorization: `Bearer ${token}` });

  async function signUp(email: string): Promise<string> {
    const password = 'correct-horse-battery';
    await http().post('/api/auth/register').send({ email, password, displayName: 'T' }).expect(201);
    const res = await http().post('/api/auth/login').send({ email, password }).expect(200);
    return res.body.accessToken as string;
  }

  const items = async (token = owner): Promise<Item[]> =>
    (await http().get('/api/shopping-list').set(as(token)).expect(200)).body;

  const addRecipe = (token: string, servings: number) =>
    http().post(`/api/shopping-list/recipes/${recipeId}`).set(as(token)).send({ servings });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
    [owner, stranger] = await Promise.all(emails.map(signUp));
    const res = await http()
      .post('/api/recipes')
      .set(as(owner))
      .send({
        title: 'Porridge',
        servings: 2,
        ingredients: [{ name: 'Oats', amount: 100, unit: 'g' }, { name: 'Salt' }],
        steps: [{ text: 'Cook.' }],
      })
      .expect(201);
    recipeId = res.body.id;
  });

  afterAll(async () => {
    await app.get(DataSource).query('DELETE FROM users WHERE email = ANY($1)', [emails]);
    await app.close();
  });

  it('scales ingredients and sums repeats, even when added at once', async () => {
    await Promise.all([addRecipe(owner, 4).expect(204), addRecipe(owner, 2).expect(204)]);

    expect((await items()).map(({ name, amount }) => ({ name, amount }))).toEqual(
      expect.arrayContaining([
        { name: 'Oats', amount: 300 },
        { name: 'Salt', amount: null },
      ]),
    );
    expect(await items()).toHaveLength(2);
  });

  it('keeps checked items separate and clears them', async () => {
    const oats = (await items()).find((item) => item.name === 'Oats')!;
    await http()
      .patch(`/api/shopping-list/${oats.id}`)
      .set(as(owner))
      .send({ checked: true })
      .expect(204);
    await http()
      .post('/api/shopping-list')
      .set(as(owner))
      .send({ name: 'oats', amount: 50, unit: 'G' })
      .expect(204);

    expect((await items()).filter((item) => item.name.toLowerCase() === 'oats')).toHaveLength(2);

    await http().delete('/api/shopping-list/checked').set(as(owner)).expect(204);
    expect((await items()).some((item) => item.checked)).toBe(false);
  });

  it('is private to its owner', async () => {
    const [first] = await items();
    expect(await items(stranger)).toEqual([]);
    await addRecipe(stranger, 2).expect(404);
    await http().delete(`/api/shopping-list/${first.id}`).set(as(stranger)).expect(404);
    await http().delete(`/api/shopping-list/${first.id}`).set(as(owner)).expect(204);
  });
});
