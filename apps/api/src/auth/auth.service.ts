import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service.js';
import type { User } from '../users/user.entity.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import { RefreshTokensService } from './refresh-tokens.service.js';

const BCRYPT_ROUNDS = 12;
// Compared against when the email is unknown, so login takes the same time either way.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS);

export interface Session {
  user: User;
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly refreshTokens: RefreshTokensService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<User> {
    if (await this.users.findByEmail(dto.email)) {
      throw new ConflictException('Email is already registered');
    }
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    return this.users.create({
      email: dto.email,
      passwordHash,
      displayName: dto.displayName,
    });
  }

  async login(dto: LoginDto): Promise<Session> {
    const user = await this.users.findByEmailWithPassword(dto.email);
    const valid = await bcrypt.compare(dto.password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !valid) throw new UnauthorizedException('Invalid email or password');
    return this.createSession(user);
  }

  /** Rotates the refresh token: the presented one is revoked and a new one is issued. */
  async refresh(rawToken: string | undefined): Promise<Session> {
    if (!rawToken) throw new UnauthorizedException('Missing refresh token');

    const token = await this.refreshTokens.find(rawToken);
    if (!token) throw new UnauthorizedException('Invalid refresh token');

    if (token.revokedAt) {
      await this.refreshTokens.revokeAllForUser(token.userId);
      throw new UnauthorizedException('Refresh token was already used');
    }
    if (token.expiresAt.getTime() <= Date.now()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    const user = await this.users.findById(token.userId);
    if (!user) throw new UnauthorizedException('Invalid refresh token');

    await this.refreshTokens.revoke(token);
    return this.createSession(user);
  }

  async logout(rawToken: string | undefined): Promise<void> {
    if (!rawToken) return;
    const token = await this.refreshTokens.find(rawToken);
    if (token) await this.refreshTokens.revoke(token);
  }

  private async createSession(user: User): Promise<Session> {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync({ sub: user.id }),
      this.refreshTokens.issue(user.id),
    ]);
    return { user, accessToken, refreshToken };
  }
}
