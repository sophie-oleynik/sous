import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tag } from '../tags/tag.entity.js';
import { RecipeIngredient } from './entities/recipe-ingredient.entity.js';
import { RecipeStep } from './entities/recipe-step.entity.js';
import { Recipe } from './entities/recipe.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Recipe, RecipeIngredient, RecipeStep, Tag])],
})
export class RecipesModule {}
