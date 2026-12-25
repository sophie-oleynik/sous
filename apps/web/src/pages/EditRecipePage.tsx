import { Navigate, useNavigate, useParams } from 'react-router';
import { useRecipe, useSaveRecipe } from '../api/recipes';
import { useAuth } from '../auth/AuthContext';
import { toFormValues } from '../recipes/form-schema';
import { LoadError, Loading } from '../recipes/QueryState';
import { RecipeForm } from '../recipes/RecipeForm';

export function EditRecipePage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const { data: recipe, error, isPending } = useRecipe(id);
  const save = useSaveRecipe(id);
  const navigate = useNavigate();

  if (isPending) return <Loading />;
  if (!recipe) return <LoadError error={error} />;
  if (recipe.authorId !== user?.id) return <Navigate to={`/recipes/${id}`} replace />;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">Edit recipe</h1>
      {/* The key resets the form if the route moves to another recipe. */}
      <RecipeForm
        key={recipe.id}
        initialValues={toFormValues(recipe)}
        submitLabel="Save changes"
        onCancel={() => navigate(`/recipes/${id}`)}
        onSubmit={async (input) => {
          await save.mutateAsync(input);
          await navigate(`/recipes/${id}`, { replace: true });
        }}
      />
    </div>
  );
}
