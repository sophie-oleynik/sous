import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export const RECIPE_SCOPES = ['mine', 'public', 'all', 'favorites'] as const;

export class ListRecipesQueryDto {
  @ApiPropertyOptional({
    enum: RECIPE_SCOPES,
    default: 'mine',
    description: '`all` means your recipes plus public ones; `favorites` are the ones you saved',
  })
  @IsOptional()
  @IsIn(RECIPE_SCOPES)
  scope: (typeof RECIPE_SCOPES)[number] = 'mine';

  @ApiPropertyOptional({ description: 'Search in title and description' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({ example: 'breakfast' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  tag?: string;

  @ApiPropertyOptional({ example: 'egg', description: 'Part of an ingredient name' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  ingredient?: string;

  @ApiPropertyOptional({ description: 'Maximum prep + cook time' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  maxMinutes?: number;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 12, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 12;
}
