import { describe, expect, it } from 'vitest';
import { emptyRecipe, recipeSchema, toFormValues, toRecipeInput } from './form-schema';

const filled = {
  ...emptyRecipe,
  title: 'Pancakes',
  tags: ' breakfast, , sweet ',
  ingredients: [
    { name: 'Milk', amount: '1,5', unit: 'cup' },
    { name: 'Salt', amount: '', unit: '' },
  ],
  steps: [{ text: 'Mix.' }],
};

describe('recipe form mapping', () => {
  it('turns typed strings into the API shape', () => {
    expect(toRecipeInput(recipeSchema.parse(filled))).toMatchObject({
      servings: 4,
      tags: ['breakfast', 'sweet'],
      ingredients: [
        { name: 'Milk', amount: 1.5, unit: 'cup' },
        { name: 'Salt', amount: null, unit: null },
      ],
    });
  });

  it('rejects amounts the API would refuse', () => {
    for (const amount of ['abc', '0', '-1', '1.2345', '1e3']) {
      const values = { ...filled, ingredients: [{ name: 'Milk', amount, unit: '' }] };
      expect(recipeSchema.safeParse(values).success, amount).toBe(false);
    }
  });

  it('round-trips a saved recipe', () => {
    const input = toRecipeInput(recipeSchema.parse(filled));
    const saved = {
      ...input,
      id: '1',
      authorId: '2',
      isFavorite: false,
      createdAt: '',
      updatedAt: '',
    };
    expect(toRecipeInput(toFormValues(saved))).toEqual(input);
  });
});
