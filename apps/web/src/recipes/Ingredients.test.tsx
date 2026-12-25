import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { RecipeDetails } from '../api/types';
import { Ingredients } from './Ingredients';

const recipe = {
  id: 'r1',
  servings: 2,
  ingredients: [
    { name: 'Flour', amount: 100, unit: 'g' },
    { name: 'Salt', amount: null, unit: null },
  ],
} as RecipeDetails;

describe('Ingredients', () => {
  it('rescales amounts with the number of servings', async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Ingredients recipe={recipe} />
      </QueryClientProvider>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'More servings' }));
    expect(screen.getByText('150 g')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Fewer servings' }));
    await userEvent.click(screen.getByRole('button', { name: 'Fewer servings' }));
    expect(screen.getByText('50 g')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Fewer servings' })).toBeDisabled();
  });
});
