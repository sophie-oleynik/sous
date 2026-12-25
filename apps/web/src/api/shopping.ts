import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { Ingredient, ShoppingItem } from './types';

const KEY = ['shopping-list'];

export function useShoppingList() {
  return useQuery({ queryKey: KEY, queryFn: () => apiFetch<ShoppingItem[]>('/shopping-list') });
}

/** A mutation that reloads the list afterwards, whether it worked or not. */
function useListMutation<T>(mutationFn: (variables: T) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}

export const useAddRecipeToList = (recipeId: string) =>
  useListMutation((servings: number) =>
    apiFetch<void>(`/shopping-list/recipes/${recipeId}`, {
      method: 'POST',
      body: JSON.stringify({ servings }),
    }),
  );

export const useAddItem = () =>
  useListMutation((item: Ingredient) =>
    apiFetch<void>('/shopping-list', { method: 'POST', body: JSON.stringify(item) }),
  );

export const useRemoveItem = () =>
  useListMutation((id: string) => apiFetch<void>(`/shopping-list/${id}`, { method: 'DELETE' }));

export const useClearChecked = () =>
  useListMutation<void>(() => apiFetch<void>('/shopping-list/checked', { method: 'DELETE' }));

/** Ticks the box immediately, since this is done while walking around a shop. */
export function useCheckItem() {
  const queryClient = useQueryClient();
  const set = (id: string, checked: boolean) =>
    queryClient.setQueryData<ShoppingItem[]>(KEY, (items) =>
      items?.map((item) => (item.id === id ? { ...item, checked } : item)),
    );

  return useMutation({
    mutationFn: ({ id, checked }: { id: string; checked: boolean }) =>
      apiFetch<void>(`/shopping-list/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ checked }),
      }),
    onMutate: async ({ id, checked }) => {
      await queryClient.cancelQueries({ queryKey: KEY });
      set(id, checked);
    },
    onError: (_error, { id, checked }) => set(id, !checked),
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
