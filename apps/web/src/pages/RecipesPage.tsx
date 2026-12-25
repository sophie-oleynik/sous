import { Link, useSearchParams } from 'react-router';
import { SCOPES, useRecipes, useTags, type RecipeFilters } from '../api/recipes';
import { Button, Spinner } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Select } from '../components/ui/Select';
import { RecipeCard } from '../recipes/RecipeCard';
import { SearchField } from '../recipes/SearchField';

const SCOPE_LABELS = { mine: 'My recipes', favorites: 'Favorites', public: 'Public', all: 'All' };

/** Filters live in the URL, so they survive reloads, the back button and sharing. */
function readFilters(params: URLSearchParams): RecipeFilters {
  return {
    scope: SCOPES.find((scope) => scope === params.get('scope')) ?? 'mine',
    search: params.get('search') ?? '',
    ingredient: params.get('ingredient') ?? '',
    tag: params.get('tag') ?? '',
    maxMinutes: /^\d+$/.test(params.get('maxMinutes') ?? '') ? params.get('maxMinutes')! : '',
    page: Math.max(1, Math.floor(Number(params.get('page')) || 1)),
  };
}

export function RecipesPage() {
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const { data, error, isPending, isFetching, refetch } = useRecipes(filters);
  const { data: tags = [] } = useTags();

  const update = (key: keyof RecipeFilters, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    // A new filter makes the old page number meaningless.
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: key !== 'page' });
  };

  const filtered = Boolean(
    filters.search || filters.ingredient || filters.tag || filters.maxMinutes,
  );
  const pageCount = data ? Math.max(1, Math.ceil(data.total / data.limit)) : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Recipes</h1>
        <Link
          to="/recipes/new"
          className="inline-flex min-h-11 items-center rounded-xl bg-accent px-4 font-medium text-accent-text hover:bg-accent-hover"
        >
          New recipe
        </Link>
      </div>

      <div role="group" aria-label="Which recipes" className="flex flex-wrap gap-2">
        {SCOPES.map((scope) => (
          <Button
            key={scope}
            variant={filters.scope === scope ? 'primary' : 'ghost'}
            aria-pressed={filters.scope === scope}
            onClick={() => update('scope', scope)}
          >
            {SCOPE_LABELS[scope]}
          </Button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchField
          label="Search"
          value={filters.search}
          onCommit={(value) => update('search', value)}
        />
        <SearchField
          label="Ingredient"
          value={filters.ingredient}
          onCommit={(value) => update('ingredient', value)}
        />
        <Select label="Tag" value={filters.tag} onChange={(e) => update('tag', e.target.value)}>
          <option value="">Any tag</option>
          {/* A tag from the URL stays selectable even before the list loads. */}
          {[...new Set([...tags, filters.tag].filter(Boolean))].map((tag) => (
            <option key={tag}>{tag}</option>
          ))}
        </Select>
        <Select
          label="Time"
          value={filters.maxMinutes}
          onChange={(e) => update('maxMinutes', e.target.value)}
        >
          <option value="">Any time</option>
          <option value="15">Up to 15 min</option>
          <option value="30">Up to 30 min</option>
          <option value="60">Up to 1 hour</option>
          <option value="120">Up to 2 hours</option>
        </Select>
      </div>

      {isPending && (
        <p role="status" className="flex items-center justify-center gap-2 py-10 text-muted">
          <Spinner /> Loading recipes
        </p>
      )}

      {error && (
        <Card role="alert" className="space-y-3 text-center">
          <p className="text-danger">{error.message}</p>
          <Button variant="ghost" onClick={() => void refetch()}>
            Try again
          </Button>
        </Card>
      )}

      {data && data.items.length === 0 && (
        <Card className="space-y-3 text-center text-muted">
          {data.total > 0 ? (
            <Button variant="ghost" onClick={() => update('page', '')}>
              Back to the first page
            </Button>
          ) : (
            <p>
              {filtered
                ? 'No recipes match these filters.'
                : filters.scope === 'mine'
                  ? 'You have no recipes yet. Add your first one!'
                  : filters.scope === 'favorites'
                    ? 'Tap the heart on a recipe to save it here.'
                    : 'No recipes here yet.'}
            </p>
          )}
        </Card>
      )}

      {data && data.items.length > 0 && (
        <ul
          aria-busy={isFetching}
          className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${isFetching ? 'opacity-70' : ''}`}
        >
          {data.items.map((recipe) => (
            <li key={recipe.id}>
              <RecipeCard recipe={recipe} />
            </li>
          ))}
        </ul>
      )}

      {pageCount > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-3">
          <Button
            variant="ghost"
            disabled={filters.page <= 1}
            onClick={() => update('page', String(filters.page - 1))}
          >
            Previous
          </Button>
          <span className="text-sm text-muted">
            Page {filters.page} of {pageCount}
          </span>
          <Button
            variant="ghost"
            disabled={filters.page >= pageCount}
            onClick={() => update('page', String(filters.page + 1))}
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
