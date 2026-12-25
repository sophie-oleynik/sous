import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Favorite } from '../favorites/favorite.entity.js';
import { normalizeTag, TagsService } from '../tags/tags.service.js';
import type { ListRecipesQueryDto } from './dto/list-recipes-query.dto.js';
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

/** Makes user input match literally inside LIKE patterns. */
export const likePattern = (value: string) => `%${value.replace(/[\\%_]/g, '\\$&')}%`;

const toSteps = (items: StepInputDto[]) => items.map(({ text }, position) => ({ text, position }));

@Injectable()
export class RecipesService {
  constructor(
    @InjectRepository(Recipe) private readonly recipes: Repository<Recipe>,
    @InjectRepository(Favorite) private readonly favorites: Repository<Favorite>,
    private readonly tags: TagsService,
  ) {}

  async list(userId: string, query: ListRecipesQueryDto): Promise<[Recipe[], number]> {
    const { scope, search, tag, ingredient, maxMinutes, page, limit } = query;
    const qb = this.recipes.createQueryBuilder('recipe').leftJoinAndSelect('recipe.tags', 'tags');

    if (scope === 'mine') qb.where('recipe.authorId = :userId', { userId });
    else if (scope === 'public') qb.where('recipe.isPublic = true');
    else qb.where('(recipe.authorId = :userId OR recipe.isPublic = true)', { userId });

    // A favorite that its author later made private stays hidden, thanks to the rule above.
    if (scope === 'favorites') {
      qb.andWhere(
        'EXISTS (SELECT 1 FROM favorites f WHERE f.recipe_id = recipe.id AND f.user_id = :userId)',
        { userId },
      );
    }

    if (search) {
      qb.andWhere('(recipe.title ILIKE :search OR recipe.description ILIKE :search)', {
        search: likePattern(search),
      });
    }
    // EXISTS rather than joins, so filtering doesn't trim the tags returned or skew paging.
    if (tag) {
      qb.andWhere(
        `EXISTS (SELECT 1 FROM recipe_tags rt JOIN tags t ON t.id = rt.tag_id
                 WHERE rt.recipe_id = recipe.id AND t.name = :tag)`,
        { tag: normalizeTag(tag) },
      );
    }
    if (ingredient) {
      qb.andWhere(
        `EXISTS (SELECT 1 FROM recipe_ingredients i
                 WHERE i.recipe_id = recipe.id AND i.name ILIKE :ingredient)`,
        { ingredient: likePattern(ingredient) },
      );
    }
    if (maxMinutes !== undefined) {
      qb.andWhere('recipe.prepMinutes + recipe.cookMinutes <= :maxMinutes', { maxMinutes });
    }

    const [recipes, total] = await qb
      .orderBy('recipe.createdAt', 'DESC')
      .addOrderBy('recipe.id', 'ASC')
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();
    await this.markFavorites(recipes, userId);
    return [recipes, total];
  }

  async addFavorite(id: string, userId: string): Promise<void> {
    await this.findVisible(id, userId);
    // Saving twice is fine.
    await this.favorites
      .createQueryBuilder()
      .insert()
      .values({ userId, recipeId: id })
      .orIgnore()
      .execute();
  }

  async removeFavorite(id: string, userId: string): Promise<void> {
    await this.favorites.delete({ userId, recipeId: id });
  }

  private async markFavorites(recipes: Recipe[], userId: string): Promise<void> {
    if (recipes.length === 0) return;
    const saved = await this.favorites.findBy({
      userId,
      recipeId: In(recipes.map((recipe) => recipe.id)),
    });
    const ids = new Set(saved.map((favorite) => favorite.recipeId));
    for (const recipe of recipes) recipe.isFavorite = ids.has(recipe.id);
  }

  /** Own recipes and public ones are visible; everything else looks like it doesn't exist. */
  async findVisible(id: string, userId: string): Promise<Recipe> {
    const recipe = await this.recipes.findOne({
      where: { id },
      relations: { ingredients: true, steps: true, tags: true },
    });
    if (!recipe || (recipe.authorId !== userId && !recipe.isPublic)) {
      throw new NotFoundException('Recipe not found');
    }
    await this.markFavorites([recipe], userId);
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
