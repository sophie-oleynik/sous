import { z } from 'zod';
import type { RecipeDetails, RecipeInput } from '../api/types';

/** Accepts a decimal comma too, as many keyboards type "1,5". */
const parseAmount = (value: string) => Number(value.trim().replace(',', '.'));

const wholeNumber = (min: number, max: number) =>
  z
    .string()
    .trim()
    .refine(
      (value) => /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max,
      `Enter a whole number from ${min} to ${max}`,
    );

const splitTags = (value: string) =>
  value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

export const ingredientSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(100, 'At most 100 characters'),
  amount: z.string().refine((value) => {
    if (!value.trim()) return true;
    const amount = parseAmount(value);
    return /^\d+([.,]\d{1,3})?$/.test(value.trim()) && amount >= 0.001 && amount <= 100000;
  }, 'Enter a number like 2 or 0.5'),
  unit: z.string().trim().max(20, 'At most 20 characters'),
});

export function toIngredient({ name, amount, unit }: z.infer<typeof ingredientSchema>) {
  return { name, amount: amount.trim() ? parseAmount(amount) : null, unit: unit || null };
}

// Limits mirror the API's CreateRecipeDto. Everything is a string, as typed into inputs.
export const recipeSchema = z.object({
  title: z.string().trim().min(1, 'Enter a title').max(120, 'At most 120 characters'),
  description: z.string().max(2000, 'At most 2000 characters'),
  servings: wholeNumber(1, 100),
  prepMinutes: wholeNumber(0, 10080),
  cookMinutes: wholeNumber(0, 10080),
  isPublic: z.boolean(),
  tags: z
    .string()
    .refine((value) => splitTags(value).length <= 10, 'At most 10 tags')
    .refine(
      (value) => splitTags(value).every((tag) => tag.length <= 40),
      'Each tag can be at most 40 characters',
    ),
  ingredients: z
    .array(ingredientSchema)
    .min(1, 'Add at least one ingredient')
    .max(100, 'At most 100 ingredients'),
  steps: z
    .array(
      z.object({
        text: z.string().trim().min(1, 'Describe the step').max(2000, 'At most 2000 characters'),
      }),
    )
    .min(1, 'Add at least one step')
    .max(50, 'At most 50 steps'),
});

export type RecipeFormValues = z.infer<typeof recipeSchema>;

export const emptyIngredient = { name: '', amount: '', unit: '' };

export const emptyRecipe: RecipeFormValues = {
  title: '',
  description: '',
  servings: '4',
  prepMinutes: '0',
  cookMinutes: '0',
  isPublic: false,
  tags: '',
  ingredients: [emptyIngredient],
  steps: [{ text: '' }],
};

export function toFormValues(recipe: RecipeDetails): RecipeFormValues {
  return {
    title: recipe.title,
    description: recipe.description,
    servings: String(recipe.servings),
    prepMinutes: String(recipe.prepMinutes),
    cookMinutes: String(recipe.cookMinutes),
    isPublic: recipe.isPublic,
    tags: recipe.tags.join(', '),
    ingredients: recipe.ingredients.map(({ name, amount, unit }) => ({
      name,
      amount: amount === null ? '' : String(amount),
      unit: unit ?? '',
    })),
    steps: recipe.steps.map(({ text }) => ({ text })),
  };
}

export function toRecipeInput(values: RecipeFormValues): RecipeInput {
  return {
    title: values.title,
    description: values.description.trim(),
    servings: Number(values.servings),
    prepMinutes: Number(values.prepMinutes),
    cookMinutes: Number(values.cookMinutes),
    isPublic: values.isPublic,
    tags: splitTags(values.tags),
    ingredients: values.ingredients.map(toIngredient),
    steps: values.steps,
  };
}
