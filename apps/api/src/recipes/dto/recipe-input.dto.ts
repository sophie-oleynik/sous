import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

// Unlike @IsOptional, this still rejects an explicit `null` for non-nullable columns.
const IfDefined = () => ValidateIf((_object, value) => value !== undefined);

export class IngredientInputDto {
  @ApiProperty({ example: 'Flour' })
  @Transform(trim)
  @IsString()
  @Length(1, 100)
  name!: string;

  @ApiPropertyOptional({ example: 200, nullable: true })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 3 })
  @Min(0.001)
  @Max(100000)
  amount?: number | null;

  @ApiPropertyOptional({ example: 'g', nullable: true })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(20)
  unit?: string | null;
}

export class StepInputDto {
  @ApiProperty({ example: 'Mix everything together.' })
  @Transform(trim)
  @IsString()
  @Length(1, 2000)
  text!: string;
}

export class CreateRecipeDto {
  @ApiProperty({ example: 'Pancakes' })
  @Transform(trim)
  @IsString()
  @Length(1, 120)
  title!: string;

  @ApiPropertyOptional()
  @IfDefined()
  @Transform(trim)
  @IsString()
  @MaxLength(2000)
  description?: string;

  @ApiProperty({ example: 4 })
  @IsInt()
  @Min(1)
  @Max(100)
  servings!: number;

  @ApiPropertyOptional({ default: 0 })
  @IfDefined()
  @IsInt()
  @Min(0)
  @Max(10080)
  prepMinutes?: number;

  @ApiPropertyOptional({ default: 0 })
  @IfDefined()
  @IsInt()
  @Min(0)
  @Max(10080)
  cookMinutes?: number;

  @ApiPropertyOptional({ default: false })
  @IfDefined()
  @IsBoolean()
  isPublic?: boolean;

  /** Order in the array is the order shown to the user. */
  @ApiProperty({ type: [IngredientInputDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => IngredientInputDto)
  ingredients!: IngredientInputDto[];

  @ApiProperty({ type: [StepInputDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => StepInputDto)
  steps!: StepInputDto[];

  @ApiPropertyOptional({ type: [String], example: ['breakfast'] })
  @IfDefined()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @Length(1, 40, { each: true })
  tags?: string[];
}
