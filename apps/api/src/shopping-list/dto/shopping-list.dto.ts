import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, Max, Min } from 'class-validator';
import { IngredientInputDto } from '../../recipes/dto/recipe-input.dto.js';
import type { ShoppingListItem } from '../shopping-list-item.entity.js';

/** A line typed by hand has the same rules as a recipe ingredient. */
export class AddItemDto extends IngredientInputDto {}

export class AddRecipeDto {
  @ApiPropertyOptional({ example: 6, description: 'Portions to shop for' })
  @IsInt()
  @Min(1)
  @Max(100)
  servings!: number;
}

export class UpdateItemDto {
  @ApiProperty()
  @IsBoolean()
  checked!: boolean;
}

export class ShoppingListItemDto {
  @ApiProperty() id!: string;
  @ApiProperty() name!: string;
  @ApiProperty({ type: Number, nullable: true }) amount!: number | null;
  @ApiProperty({ type: String, nullable: true }) unit!: string | null;
  @ApiProperty() checked!: boolean;

  static from({ id, name, amount, unit, checked }: ShoppingListItem): ShoppingListItemDto {
    return { id, name, amount, unit, checked };
  }
}
