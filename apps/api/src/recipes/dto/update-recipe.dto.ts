import { PartialType } from '@nestjs/swagger';
import { CreateRecipeDto } from './recipe-input.dto.js';

/** Omitted fields are kept; `ingredients`, `steps` and `tags` are replaced as whole lists. */
export class UpdateRecipeDto extends PartialType(CreateRecipeDto, { skipNullProperties: false }) {}
