import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useDeleteRecipe, useRecipe } from '../api/recipes';
import { useAuth } from '../auth/AuthContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { formatAmount, formatMinutes } from '../recipes/format';
import { LoadError, Loading } from '../recipes/QueryState';
import { TagList } from '../recipes/TagList';

function OwnerActions({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const remove = useDeleteRecipe(id);
  const navigate = useNavigate();

  // Distinct keys: otherwise React reuses the focused "Delete" button as "Yes, delete".
  if (!confirming) {
    return (
      <div key="actions" className="flex gap-2">
        <Link
          to={`/recipes/${id}/edit`}
          className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 font-medium hover:border-accent"
        >
          Edit
        </Link>
        <Button variant="ghost" onClick={() => setConfirming(true)}>
          Delete
        </Button>
      </div>
    );
  }

  return (
    <div key="confirm" className="flex flex-wrap items-center gap-2">
      <span className="font-medium">Delete this recipe?</span>
      <Button
        loading={remove.isPending}
        onClick={() =>
          remove.mutate(undefined, { onSuccess: () => navigate('/', { replace: true }) })
        }
      >
        Yes, delete
      </Button>
      {/* The safe choice gets focus. */}
      <Button autoFocus variant="ghost" onClick={() => setConfirming(false)}>
        Cancel
      </Button>
      {remove.error && (
        <p role="alert" className="w-full text-sm text-danger">
          {remove.error.message}
        </p>
      )}
    </div>
  );
}

export function RecipePage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const { data: recipe, error, isPending } = useRecipe(id);

  if (isPending) return <Loading />;
  if (!recipe) return <LoadError error={error} />;

  return (
    <article className="space-y-6">
      <Link to="/" className="text-sm text-accent underline">
        Back to recipes
      </Link>
      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-3xl font-bold break-words">{recipe.title}</h1>
          {recipe.authorId === user?.id && <OwnerActions id={recipe.id} />}
        </div>
        {recipe.description && <p className="whitespace-pre-line">{recipe.description}</p>}
        <p className="text-sm text-muted">
          {recipe.servings} servings · Prep {formatMinutes(recipe.prepMinutes)} · Cook{' '}
          {formatMinutes(recipe.cookMinutes)} · {recipe.isPublic ? 'Public' : 'Private'}
        </p>
        <TagList tags={recipe.tags} />
      </header>

      <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
        <Card className="self-start">
          <h2 className="mb-3 text-lg font-semibold">Ingredients</h2>
          <ul className="divide-y divide-line">
            {recipe.ingredients.map((item, index) => (
              <li key={index} className="flex justify-between gap-3 py-2">
                <span>{item.name}</span>
                <span className="text-right text-muted">
                  {formatAmount(item.amount, item.unit)}
                </span>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="mb-3 text-lg font-semibold">Method</h2>
          <ol className="list-decimal space-y-4 pl-5 marker:font-semibold marker:text-accent">
            {recipe.steps.map((step, index) => (
              <li key={index} className="whitespace-pre-line">
                {step.text}
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </article>
  );
}
