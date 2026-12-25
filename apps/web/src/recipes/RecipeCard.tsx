import { Link } from 'react-router';
import type { RecipeSummary } from '../api/types';
import { formatMinutes } from './format';
import { TagList } from './TagList';

export function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  const total = recipe.prepMinutes + recipe.cookMinutes;

  return (
    <Link
      to={`/recipes/${recipe.id}`}
      className="flex h-full flex-col gap-2 rounded-2xl border border-line bg-surface p-5 shadow-sm transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
    >
      <h2 className="text-lg font-semibold break-words">{recipe.title}</h2>
      {recipe.description && (
        <p className="line-clamp-2 text-sm text-muted">{recipe.description}</p>
      )}
      <p className="mt-auto text-sm text-muted">
        {total > 0 && `${formatMinutes(total)} · `}
        {recipe.servings} servings
        {recipe.isPublic && ' · Public'}
      </p>
      <TagList tags={recipe.tags} />
    </Link>
  );
}
