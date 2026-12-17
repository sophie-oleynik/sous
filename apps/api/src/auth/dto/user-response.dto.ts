import { ApiProperty } from '@nestjs/swagger';
import type { User } from '../../users/user.entity.js';

export class UserResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty()
  displayName!: string;

  static from(user: User): UserResponseDto {
    return { id: user.id, email: user.email, displayName: user.displayName };
  }
}
