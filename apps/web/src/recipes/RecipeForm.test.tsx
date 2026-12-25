import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { emptyRecipe } from './form-schema';
import { RecipeForm } from './RecipeForm';

function renderForm() {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  render(
    <RecipeForm
      initialValues={emptyRecipe}
      submitLabel="Create recipe"
      onSubmit={onSubmit}
      onCancel={vi.fn()}
    />,
  );
  return onSubmit;
}

const submit = () => userEvent.click(screen.getByRole('button', { name: 'Create recipe' }));

describe('RecipeForm', () => {
  it('blocks an empty recipe', async () => {
    const onSubmit = renderForm();
    await submit();

    expect(await screen.findByText('Enter a title')).toBeInTheDocument();
    expect(screen.getByText('Describe the step')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits added ingredients in order', async () => {
    const onSubmit = renderForm();
    await userEvent.type(screen.getByLabelText('Title'), 'Toast');
    await userEvent.type(screen.getByLabelText('Ingredient 1 name'), 'Bread');
    await userEvent.click(screen.getByRole('button', { name: 'Add ingredient' }));
    await userEvent.type(screen.getByLabelText('Ingredient 2 name'), 'Butter');
    await userEvent.type(screen.getByLabelText('Step 1'), 'Toast it.');
    await submit();

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Toast',
        ingredients: [
          { name: 'Bread', amount: null, unit: null },
          { name: 'Butter', amount: null, unit: null },
        ],
      }),
    );
  });
});
