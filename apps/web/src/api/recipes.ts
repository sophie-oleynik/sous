import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { RecipeDetails, RecipeInput, RecipePage } from './types';

export const SCOPES = ['mine', 'public', 'all'] as const;

export interface RecipeFilters {
  scope: (typeof SCOPES)[number];
  search: string;
  ingredient: string;
  tag: string;
  maxMinutes: string;
  page: number;
}

export function toQueryString(filters: RecipeFilters): string {
  const params = new URLSearchParams({ scope: filters.scope, page: String(filters.page) });
  for (const key of ['search', 'ingredient', 'tag', 'maxMinutes'] as const) {
    const value = filters[key].trim();
    if (value) params.set(key, value);
  }
  return params.toString();
}

export function useRecipes(filters: RecipeFilters) {
  const query = toQueryString(filters);
  return useQuery({
    queryKey: ['recipes', query],
    queryFn: () => apiFetch<RecipePage>(`/recipes?${query}`),
    // Keeps the current results on screen while the next page or filter loads.
    placeholderData: keepPreviousData,
  });
}

export function useRecipe(id: string) {
  return useQuery({
    queryKey: ['recipe', id],
    queryFn: () => apiFetch<RecipeDetails>(`/recipes/${encodeURIComponent(id)}`),
  });
}

export function useTags() {
  return useQuery({ queryKey: ['tags'], queryFn: () => apiFetch<string[]>('/tags') });
}

/** Creates a recipe, or updates it when an id is given. */
export function useSaveRecipe(id?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RecipeInput) =>
      apiFetch<RecipeDetails>(id ? `/recipes/${id}` : '/recipes', {
        method: id ? 'PATCH' : 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: (recipe) => {
      queryClient.setQueryData(['recipe', recipe.id], recipe);
      void queryClient.invalidateQueries({ queryKey: ['recipes'] });
      void queryClient.invalidateQueries({ queryKey: ['tags'] });
    },
  });
}

export function useDeleteRecipe(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<void>(`/recipes/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['recipes'] });
      void queryClient.invalidateQueries({ queryKey: ['tags'] });
    },
  });
}
