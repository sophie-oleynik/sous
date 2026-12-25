import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  useAddItem,
  useCheckItem,
  useClearChecked,
  useRemoveItem,
  useShoppingList,
} from '../api/shopping';
import { Button, Spinner } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { TextField } from '../components/ui/TextField';
import { ingredientSchema, toIngredient } from '../recipes/form-schema';
import { formatAmount } from '../recipes/format';

type ItemValues = z.infer<typeof ingredientSchema>;

function AddItemForm() {
  const add = useAddItem();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ItemValues>({
    resolver: zodResolver(ingredientSchema),
    defaultValues: { name: '', amount: '', unit: '' },
  });

  const onSubmit = handleSubmit((values) =>
    add.mutate(toIngredient(values), { onSuccess: () => reset() }),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-2">
      <div className="grid grid-cols-2 items-start gap-2 sm:grid-cols-[3fr_1fr_1fr_auto]">
        <div className="col-span-2 sm:col-span-1">
          <TextField
            label="Item"
            hideLabel
            placeholder="Add an item"
            error={errors.name?.message}
            {...register('name')}
          />
        </div>
        <TextField
          label="Amount"
          hideLabel
          placeholder="Amount"
          inputMode="decimal"
          error={errors.amount?.message}
          {...register('amount')}
        />
        <TextField
          label="Unit"
          hideLabel
          placeholder="Unit"
          error={errors.unit?.message}
          {...register('unit')}
        />
        <Button type="submit" loading={add.isPending} className="col-span-2 sm:col-span-1">
          Add
        </Button>
      </div>
      {add.error && (
        <p role="alert" className="text-sm text-danger">
          {add.error.message}
        </p>
      )}
    </form>
  );
}

export function ShoppingListPage() {
  const { data: items, error, isPending, refetch } = useShoppingList();
  const check = useCheckItem();
  const remove = useRemoveItem();
  const clear = useClearChecked();
  const failed = check.error ?? remove.error ?? clear.error;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Shopping list</h1>
        {items?.some((item) => item.checked) && (
          <Button variant="ghost" loading={clear.isPending} onClick={() => clear.mutate()}>
            Clear checked
          </Button>
        )}
      </div>

      <AddItemForm />

      {failed && (
        <p role="alert" className="text-danger">
          {failed.message}
        </p>
      )}

      {isPending && (
        <p role="status" className="flex items-center justify-center gap-2 py-10 text-muted">
          <Spinner /> Loading the list
        </p>
      )}

      {error && !items && (
        <Card role="alert" className="space-y-3 text-center">
          <p className="text-danger">{error.message}</p>
          <Button variant="ghost" onClick={() => void refetch()}>
            Try again
          </Button>
        </Card>
      )}

      {items?.length === 0 && (
        <Card className="text-center text-muted">
          Nothing to buy. Add items here or from a recipe.
        </Card>
      )}

      {items && items.length > 0 && (
        <Card className="!py-2">
          <ul className="divide-y divide-line">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-2">
                <label className="flex min-h-12 flex-1 items-center gap-3">
                  <input
                    type="checkbox"
                    className="size-5 shrink-0 accent-accent"
                    checked={item.checked}
                    onChange={(event) =>
                      check.mutate({ id: item.id, checked: event.target.checked })
                    }
                  />
                  <span className={`flex-1 ${item.checked ? 'text-muted line-through' : ''}`}>
                    {item.name}
                  </span>
                  <span className="text-muted">{formatAmount(item.amount, item.unit)}</span>
                </label>
                <Button
                  variant="ghost"
                  className="size-11 !border-transparent !px-0"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => remove.mutate(item.id)}
                >
                  <span aria-hidden="true">✕</span>
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
