import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TagsService } from '../tags/tags.service.js';
import type { CreateRecipeDto, IngredientInputDto, StepInputDto } from './dto/recipe-input.dto.js';
import type { UpdateRecipeDto } from './dto/update-recipe.dto.js';
import { RecipeIngredient } from './entities/recipe-ingredient.entity.js';
import { RecipeStep } from './entities/recipe-step.entity.js';
import { Recipe } from './entities/recipe.entity.js';

const toIngredients = (items: IngredientInputDto[]) =>
  items.map(({ name, amount, unit }, position) => ({
    name,
    amount: amount ?? null,
    unit: unit || null,
    position,
  }));

const toSteps = (items: StepInputDto[]) => items.map(({ text }, position) => ({ text, position }));

@Injectable()
export class RecipesService {
  constructor(
    @InjectRepository(Recipe) private readonly recipes: Repository<Recipe>,
    private readonly tags: TagsService,
  ) {}

  /** Own recipes and public ones are visible; everything else looks like it doesn't exist. */
  async findVisible(id: string, userId: string): Promise<Recipe> {
    const recipe = await this.recipes.findOne({
      where: { id },
      relations: { ingredients: true, steps: true, tags: true },
    });
    if (!recipe || (recipe.authorId !== userId && !recipe.isPublic)) {
      throw new NotFoundException('Recipe not found');
    }
    return recipe;
  }

  async create(userId: string, dto: CreateRecipeDto): Promise<Recipe> {
    const { ingredients, steps, tags, ...fields } = dto;
    const saved = await this.recipes.save(
      this.recipes.create({
        ...fields,
        authorId: userId,
        ingredients: toIngredients(ingredients),
        steps: toSteps(steps),
        tags: await this.tags.resolve(tags ?? []),
      }),
    );
    return this.findVisible(saved.id, userId);
  }

  async update(id: string, userId: string, dto: UpdateRecipeDto): Promise<Recipe> {
    await this.findOwned(id, userId);
    const { ingredients, steps, tags, ...fields } = dto;
    const resolvedTags = tags ? await this.tags.resolve(tags) : undefined;

    // One transaction, so a failure can't leave a recipe without ingredients or steps.
    await this.recipes.manager.transaction(async (manager) => {
      const recipe = await manager.findOneOrFail(Recipe, {
        where: { id },
        relations: { tags: true },
      });
      Object.assign(recipe, fields);
      if (resolvedTags) recipe.tags = resolvedTags;
      // Bumps updatedAt even when only child lists changed.
      recipe.updatedAt = new Date();
      await manager.save(recipe);

      if (ingredients) {
        await manager.delete(RecipeIngredient, { recipe: { id } });
        await manager.insert(
          RecipeIngredient,
          toIngredients(ingredients).map((item) => ({ ...item, recipe: { id } })),
        );
      }
      if (steps) {
        await manager.delete(RecipeStep, { recipe: { id } });
        await manager.insert(
          RecipeStep,
          toSteps(steps).map((item) => ({ ...item, recipe: { id } })),
        );
      }
    });

    return this.findVisible(id, userId);
  }

  async remove(id: string, userId: string): Promise<void> {
    await this.findOwned(id, userId);
    await this.recipes.delete({ id });
  }

  private async findOwned(id: string, userId: string): Promise<Recipe> {
    const recipe = await this.findVisible(id, userId);
    if (recipe.authorId !== userId) {
      throw new ForbiddenException('Only the author can change this recipe');
    }
    return recipe;
  }
}
