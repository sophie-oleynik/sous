import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Favorite } from '../favorites/favorite.entity.js';
import { TagsModule } from '../tags/tags.module.js';
import { RecipeIngredient } from './entities/recipe-ingredient.entity.js';
import { RecipeStep } from './entities/recipe-step.entity.js';
import { Recipe } from './entities/recipe.entity.js';
import { RecipesController } from './recipes.controller.js';
import { RecipesService } from './recipes.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Recipe, RecipeIngredient, RecipeStep, Favorite]), TagsModule],
  controllers: [RecipesController],
  providers: [RecipesService],
  exports: [RecipesService],
})
export class RecipesModule {}
