export interface User {
  id: string;
  email: string;
  displayName: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface RecipeSummary {
  id: string;
  authorId: string;
  title: string;
  description: string;
  servings: number;
  prepMinutes: number;
  cookMinutes: number;
  isPublic: boolean;
  isFavorite: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Ingredient {
  name: string;
  amount: number | null;
  unit: string | null;
}

export interface RecipeDetails extends RecipeSummary {
  ingredients: Ingredient[];
  steps: { text: string }[];
}

export interface RecipePage {
  items: RecipeSummary[];
  total: number;
  page: number;
  limit: number;
}

export interface RecipeInput {
  title: string;
  description: string;
  servings: number;
  prepMinutes: number;
  cookMinutes: number;
  isPublic: boolean;
  ingredients: Ingredient[];
  steps: { text: string }[];
  tags: string[];
}

export interface ShoppingItem {
  id: string;
  name: string;
  amount: number | null;
  unit: string | null;
  checked: boolean;
}
