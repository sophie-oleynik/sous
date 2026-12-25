import { useState } from 'react';
import { Link } from 'react-router';
import { useAddRecipeToList } from '../api/shopping';
import type { RecipeDetails } from '../api/types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { formatAmount, scaleAmount } from './format';

export function Ingredients({ recipe }: { recipe: RecipeDetails }) {
  const [servings, setServings] = useState(recipe.servings);
  const addToList = useAddRecipeToList(recipe.id);
  const factor = servings / recipe.servings;

  const change = (next: number) => {
    setServings(next);
    // The old "Added" message would describe a different number of servings.
    addToList.reset();
  };

  return (
    <Card className="self-start">
      <h2 className="mb-3 text-lg font-semibold">Ingredients</h2>
      <div className="mb-3 flex items-center justify-between gap-2">
        <Button
          variant="ghost"
          className="size-11 !px-0"
          aria-label="Fewer servings"
          disabled={servings <= 1}
          onClick={() => change(servings - 1)}
        >
          <span aria-hidden="true">−</span>
        </Button>
        <p aria-live="polite" className="text-center font-medium">
          {servings} servings
        </p>
        <Button
          variant="ghost"
          className="size-11 !px-0"
          aria-label="More servings"
          disabled={servings >= 100}
          onClick={() => change(servings + 1)}
        >
          <span aria-hidden="true">+</span>
        </Button>
      </div>
      <ul className="divide-y divide-line">
        {recipe.ingredients.map((item, index) => (
          <li key={index} className="flex justify-between gap-3 py-2">
            <span>{item.name}</span>
            <span className="text-right text-muted">
              {formatAmount(scaleAmount(item.amount, factor), item.unit)}
            </span>
          </li>
        ))}
      </ul>
      <Button
        className="mt-4 w-full"
        loading={addToList.isPending}
        onClick={() => addToList.mutate(servings)}
      >
        Add to shopping list
      </Button>
      {addToList.isSuccess && (
        <p role="status" className="mt-2 text-sm">
          Added.{' '}
          <Link to="/shopping-list" className="text-accent underline">
            Open the list
          </Link>
        </p>
      )}
      {addToList.error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {addToList.error.message}
        </p>
      )}
    </Card>
  );
}
