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
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthUser } from '../auth/jwt.strategy.js';
import {
  AddItemDto,
  AddRecipeDto,
  ShoppingListItemDto,
  UpdateItemDto,
} from './dto/shopping-list.dto.js';
import { ShoppingListService } from './shopping-list.service.js';

@ApiTags('shopping list')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('shopping-list')
export class ShoppingListController {
  constructor(private readonly list: ShoppingListService) {}

  @Get()
  @ApiOperation({ summary: 'Your shopping list, unchecked items first' })
  @ApiOkResponse({ type: [ShoppingListItemDto] })
  async findAll(@CurrentUser() user: AuthUser): Promise<ShoppingListItemDto[]> {
    return (await this.list.findAll(user.id)).map((item) => ShoppingListItemDto.from(item));
  }

  @Post()
  @HttpCode(204)
  @ApiOperation({ summary: 'Add an item by hand' })
  add(@CurrentUser() user: AuthUser, @Body() dto: AddItemDto): Promise<void> {
    const { name, amount = null, unit = null } = dto;
    return this.list.add(user.id, [{ name, amount, unit }]);
  }

  @Post('recipes/:recipeId')
  @HttpCode(204)
  @ApiOperation({ summary: "Add a recipe's ingredients, scaled to the given servings" })
  addRecipe(
    @CurrentUser() user: AuthUser,
    @Param('recipeId', ParseUUIDPipe) recipeId: string,
    @Body() dto: AddRecipeDto,
  ): Promise<void> {
    return this.list.addRecipe(user.id, recipeId, dto.servings);
  }

  @Patch(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Check or uncheck an item' })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateItemDto,
  ): Promise<void> {
    return this.list.setChecked(user.id, id, dto.checked);
  }

  @Delete('checked')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove all checked items' })
  removeChecked(@CurrentUser() user: AuthUser): Promise<void> {
    return this.list.removeChecked(user.id);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove an item' })
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.list.remove(user.id, id);
  }
}
