import { zodResolver } from '@hookform/resolvers/zod';
import { useFieldArray, useForm } from 'react-hook-form';
import type { RecipeInput } from '../api/types';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { TextArea } from '../components/ui/TextArea';
import { TextField } from '../components/ui/TextField';
import { emptyIngredient, recipeSchema, toRecipeInput, type RecipeFormValues } from './form-schema';

interface RecipeFormProps {
  initialValues: RecipeFormValues;
  submitLabel: string;
  onSubmit: (input: RecipeInput) => Promise<void>;
  onCancel: () => void;
}

export function RecipeForm({ initialValues, submitLabel, onSubmit, onCancel }: RecipeFormProps) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RecipeFormValues>({
    resolver: zodResolver(recipeSchema),
    defaultValues: initialValues,
  });
  const ingredients = useFieldArray({ control, name: 'ingredients' });
  const steps = useFieldArray({ control, name: 'steps' });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(toRecipeInput(values));
    } catch (error) {
      setError('root', { message: (error as Error).message });
    }
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Card className="space-y-4">
        <TextField label="Title" error={errors.title?.message} {...register('title')} />
        <TextArea
          label="Description"
          error={errors.description?.message}
          {...register('description')}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <TextField
            label="Servings"
            inputMode="numeric"
            error={errors.servings?.message}
            {...register('servings')}
          />
          <TextField
            label="Prep (minutes)"
            inputMode="numeric"
            error={errors.prepMinutes?.message}
            {...register('prepMinutes')}
          />
          <TextField
            label="Cook (minutes)"
            inputMode="numeric"
            error={errors.cookMinutes?.message}
            {...register('cookMinutes')}
          />
        </div>
        <TextField
          label="Tags (comma separated)"
          placeholder="breakfast, vegetarian"
          error={errors.tags?.message}
          {...register('tags')}
        />
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" className="size-5 accent-accent" {...register('isPublic')} />
          Make this recipe public
        </label>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">Ingredients</h2>
        {ingredients.fields.map((field, index) => (
          <fieldset
            key={field.id}
            className="grid grid-cols-[1fr_1fr_auto] items-start gap-2 sm:grid-cols-[3fr_1fr_1fr_auto]"
          >
            <legend className="sr-only">Ingredient {index + 1}</legend>
            <div className="col-span-3 sm:col-span-1">
              <TextField
                label={`Ingredient ${index + 1} name`}
                hideLabel
                placeholder="Name"
                error={errors.ingredients?.[index]?.name?.message}
                {...register(`ingredients.${index}.name`)}
              />
            </div>
            <TextField
              label={`Ingredient ${index + 1} amount`}
              hideLabel
              placeholder="Amount"
              inputMode="decimal"
              error={errors.ingredients?.[index]?.amount?.message}
              {...register(`ingredients.${index}.amount`)}
            />
            <TextField
              label={`Ingredient ${index + 1} unit`}
              hideLabel
              placeholder="Unit"
              error={errors.ingredients?.[index]?.unit?.message}
              {...register(`ingredients.${index}.unit`)}
            />
            <Button
              variant="ghost"
              className="size-11 !px-0"
              aria-label={`Remove ingredient ${index + 1}`}
              disabled={ingredients.fields.length === 1}
              onClick={() => ingredients.remove(index)}
            >
              <span aria-hidden="true">✕</span>
            </Button>
          </fieldset>
        ))}
        <Button
          variant="ghost"
          disabled={ingredients.fields.length >= 100}
          onClick={() => ingredients.append(emptyIngredient)}
        >
          Add ingredient
        </Button>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-lg font-semibold">Method</h2>
        {steps.fields.map((field, index) => (
          <div key={field.id} className="grid grid-cols-[1fr_auto] items-start gap-2">
            <TextArea
              label={`Step ${index + 1}`}
              error={errors.steps?.[index]?.text?.message}
              {...register(`steps.${index}.text`)}
            />
            <Button
              variant="ghost"
              className="mt-6 size-11 !px-0"
              aria-label={`Remove step ${index + 1}`}
              disabled={steps.fields.length === 1}
              onClick={() => steps.remove(index)}
            >
              <span aria-hidden="true">✕</span>
            </Button>
          </div>
        ))}
        <Button
          variant="ghost"
          disabled={steps.fields.length >= 50}
          onClick={() => steps.append({ text: '' })}
        >
          Add step
        </Button>
      </Card>

      {errors.root && (
        <p role="alert" className="text-danger">
          {errors.root.message}
        </p>
      )}
      <div className="flex gap-2">
        <Button type="submit" loading={isSubmitting}>
          {submitLabel}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
