import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RecipesService } from '../recipes/recipes.service.js';
import { mergeKey, roundAmount, scaleLines, type Line } from './merge.js';
import { ShoppingListItem } from './shopping-list-item.entity.js';

@Injectable()
export class ShoppingListService {
  constructor(
    @InjectRepository(ShoppingListItem) private readonly items: Repository<ShoppingListItem>,
    private readonly recipes: RecipesService,
  ) {}

  findAll(userId: string): Promise<ShoppingListItem[]> {
    return this.items.find({
      where: { userId },
      order: { checked: 'ASC', createdAt: 'ASC', name: 'ASC' },
    });
  }

  async addRecipe(userId: string, recipeId: string, servings: number): Promise<void> {
    // Throws 404 for recipes the user can't see.
    const recipe = await this.recipes.findVisible(recipeId, userId);
    const ingredients = [...(recipe.ingredients ?? [])].sort((a, b) => a.position - b.position);
    await this.add(userId, scaleLines(ingredients, servings / recipe.servings));
  }

  /** Adds lines, summing them into matching unchecked items. */
  async add(userId: string, lines: Line[]): Promise<void> {
    await this.items.manager.transaction(async (manager) => {
      // Two concurrent adds would otherwise both miss each other's items and duplicate them.
      await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [userId]);

      const open = await manager.findBy(ShoppingListItem, { userId, checked: false });
      const byKey = new Map(open.map((item) => [mergeKey(item), item]));
      const changed = new Set<ShoppingListItem>();

      for (const { name, amount, unit } of lines) {
        const line = { name: name.trim(), amount, unit: unit || null };
        const existing = byKey.get(mergeKey(line));
        if (existing) {
          if (existing.amount !== null && amount !== null) {
            existing.amount = roundAmount(existing.amount + amount);
            changed.add(existing);
          }
        } else {
          const item = manager.create(ShoppingListItem, { ...line, userId, checked: false });
          byKey.set(mergeKey(line), item);
          changed.add(item);
        }
      }

      await manager.save([...changed]);
    });
  }

  async setChecked(userId: string, id: string, checked: boolean): Promise<void> {
    // Scoping by user makes other people's items look like they don't exist.
    const result = await this.items.update({ id, userId }, { checked });
    if (!result.affected) throw new NotFoundException('Item not found');
  }

  async remove(userId: string, id: string): Promise<void> {
    const result = await this.items.delete({ id, userId });
    if (!result.affected) throw new NotFoundException('Item not found');
  }

  async removeChecked(userId: string): Promise<void> {
    await this.items.delete({ userId, checked: true });
  }
}
