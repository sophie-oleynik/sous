import { ApiProperty } from '@nestjs/swagger';
import type { Recipe } from '../entities/recipe.entity.js';

export class RecipeSummaryDto {
  @ApiProperty() id!: string;
  @ApiProperty() authorId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() description!: string;
  @ApiProperty() servings!: number;
  @ApiProperty() prepMinutes!: number;
  @ApiProperty() cookMinutes!: number;
  @ApiProperty() isPublic!: boolean;
  @ApiProperty() isFavorite!: boolean;
  @ApiProperty({ type: [String] }) tags!: string[];
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;

  static from(recipe: Recipe): RecipeSummaryDto {
    return {
      id: recipe.id,
      authorId: recipe.authorId,
      title: recipe.title,
      description: recipe.description,
      servings: recipe.servings,
      prepMinutes: recipe.prepMinutes,
      cookMinutes: recipe.cookMinutes,
      isPublic: recipe.isPublic,
      isFavorite: recipe.isFavorite ?? false,
      tags: (recipe.tags ?? []).map((tag) => tag.name).sort(),
      createdAt: recipe.createdAt,
      updatedAt: recipe.updatedAt,
    };
  }
}

export class IngredientDto {
  @ApiProperty() name!: string;
  @ApiProperty({ type: Number, nullable: true }) amount!: number | null;
  @ApiProperty({ type: String, nullable: true }) unit!: string | null;
}

export class StepDto {
  @ApiProperty() text!: string;
}

export class RecipeDetailsDto extends RecipeSummaryDto {
  @ApiProperty({ type: [IngredientDto] }) ingredients!: IngredientDto[];
  @ApiProperty({ type: [StepDto] }) steps!: StepDto[];

  static override from(recipe: Recipe): RecipeDetailsDto {
    const byPosition = (a: { position: number }, b: { position: number }) =>
      a.position - b.position;
    return {
      ...RecipeSummaryDto.from(recipe),
      ingredients: [...(recipe.ingredients ?? [])]
        .sort(byPosition)
        .map(({ name, amount, unit }) => ({ name, amount, unit })),
      steps: [...(recipe.steps ?? [])].sort(byPosition).map(({ text }) => ({ text })),
    };
  }
}

export class RecipePageDto {
  @ApiProperty({ type: [RecipeSummaryDto] }) items!: RecipeSummaryDto[];
  @ApiProperty() total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() limit!: number;
}
