import { Link } from 'react-router';
import type { RecipeSummary } from '../api/types';
import { FavoriteButton } from './FavoriteButton';
import { formatMinutes } from './format';
import { TagList } from './TagList';

export function RecipeCard({ recipe }: { recipe: RecipeSummary }) {
  const total = recipe.prepMinutes + recipe.cookMinutes;

  return (
    // The button sits beside the link, not inside it: interactive elements can't nest.
    <div className="relative h-full">
      <Link
        to={`/recipes/${recipe.id}`}
        className="flex h-full flex-col gap-2 rounded-2xl border border-line bg-surface p-5 shadow-sm transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
      >
        <h2 className="pr-12 text-lg font-semibold break-words">{recipe.title}</h2>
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
      <div className="absolute top-3 right-3">
        <FavoriteButton id={recipe.id} title={recipe.title} isFavorite={recipe.isFavorite} />
      </div>
    </div>
  );
}
