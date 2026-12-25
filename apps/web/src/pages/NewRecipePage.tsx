import { useNavigate } from 'react-router';
import { useSaveRecipe } from '../api/recipes';
import { emptyRecipe } from '../recipes/form-schema';
import { RecipeForm } from '../recipes/RecipeForm';

export function NewRecipePage() {
  const save = useSaveRecipe();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-2xl font-bold">New recipe</h1>
      <RecipeForm
        initialValues={emptyRecipe}
        submitLabel="Create recipe"
        onCancel={() => navigate('/')}
        onSubmit={async (input) => {
          const recipe = await save.mutateAsync(input);
          await navigate(`/recipes/${recipe.id}`, { replace: true });
        }}
      />
    </div>
  );
}
