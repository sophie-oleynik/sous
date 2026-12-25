import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthUser } from '../auth/jwt.strategy.js';
import { ListRecipesQueryDto } from './dto/list-recipes-query.dto.js';
import { CreateRecipeDto } from './dto/recipe-input.dto.js';
import { RecipeDetailsDto, RecipePageDto, RecipeSummaryDto } from './dto/recipe-response.dto.js';
import { UpdateRecipeDto } from './dto/update-recipe.dto.js';
import { RecipesService } from './recipes.service.js';

@ApiTags('recipes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('recipes')
export class RecipesController {
  constructor(private readonly recipes: RecipesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a recipe' })
  @ApiCreatedResponse({ type: RecipeDetailsDto })
  async create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateRecipeDto,
  ): Promise<RecipeDetailsDto> {
    return RecipeDetailsDto.from(await this.recipes.create(user.id, dto));
  }

  @Get()
  @ApiOperation({ summary: 'List and search recipes' })
  @ApiOkResponse({ type: RecipePageDto })
  async list(
    @CurrentUser() user: AuthUser,
    @Query() query: ListRecipesQueryDto,
  ): Promise<RecipePageDto> {
    const [recipes, total] = await this.recipes.list(user.id, query);
    return {
      items: recipes.map((recipe) => RecipeSummaryDto.from(recipe)),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a recipe (your own or a public one)' })
  @ApiOkResponse({ type: RecipeDetailsDto })
  @ApiNotFoundResponse()
  async findOne(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<RecipeDetailsDto> {
    return RecipeDetailsDto.from(await this.recipes.findVisible(id, user.id));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update your recipe' })
  @ApiOkResponse({ type: RecipeDetailsDto })
  @ApiForbiddenResponse()
  @ApiNotFoundResponse()
  async update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRecipeDto,
  ): Promise<RecipeDetailsDto> {
    return RecipeDetailsDto.from(await this.recipes.update(id, user.id, dto));
  }

  @Put(':id/favorite')
  @HttpCode(204)
  @ApiOperation({ summary: 'Save a recipe to favorites' })
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  addFavorite(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.recipes.addFavorite(id, user.id);
  }

  @Delete(':id/favorite')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove a recipe from favorites' })
  @ApiNoContentResponse()
  removeFavorite(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<void> {
    return this.recipes.removeFavorite(id, user.id);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete your recipe' })
  @ApiNoContentResponse()
  @ApiForbiddenResponse()
  @ApiNotFoundResponse()
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.recipes.remove(id, user.id);
  }
}
