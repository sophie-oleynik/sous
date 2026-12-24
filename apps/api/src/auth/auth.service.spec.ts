import { ConflictException } from '@nestjs/common';
import bcrypt from 'bcryptjs';
import { AuthService } from './auth.service.js';
import type { UsersService } from '../users/users.service.js';
import type { User } from '../users/user.entity.js';

describe('AuthService.register', () => {
  const dto = { email: 'a@b.co', password: 'password123', displayName: 'A' };

  it('stores a bcrypt hash, never the plain password', async () => {
    const create = vi.fn(async (data) => ({ id: '1', ...data }) as User);
    const users = {
      findByEmail: vi.fn().mockResolvedValue(null),
      create,
    } as unknown as UsersService;

    await new AuthService(users, {} as never, {} as never).register(dto);

    const saved = create.mock.calls[0][0];
    expect(saved.passwordHash).not.toBe(dto.password);
    expect(await bcrypt.compare(dto.password, saved.passwordHash)).toBe(true);
  });

  it('rejects an already registered email', async () => {
    const users = {
      findByEmail: vi.fn().mockResolvedValue({ id: '1' }),
      create: vi.fn(),
    } as unknown as UsersService;

    await expect(
      new AuthService(users, {} as never, {} as never).register(dto),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(users.create).not.toHaveBeenCalled();
  });
});
