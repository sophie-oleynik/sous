import { createHash, randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import type { Env } from '../config/env.validation.js';
import { RefreshToken } from './refresh-token.entity.js';

const DAY_MS = 24 * 60 * 60 * 1000;

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class RefreshTokensService {
  constructor(
    @InjectRepository(RefreshToken) private readonly tokens: Repository<RefreshToken>,
    private readonly config: ConfigService<Env, true>,
  ) {}

  get ttlMs(): number {
    return this.config.get('REFRESH_TTL_DAYS', { infer: true }) * DAY_MS;
  }

  /** Creates a token for the user and returns the raw value to put in the cookie. */
  async issue(userId: string): Promise<string> {
    const raw = randomBytes(48).toString('base64url');
    await this.tokens.save(
      this.tokens.create({
        userId,
        tokenHash: hashToken(raw),
        expiresAt: new Date(Date.now() + this.ttlMs),
        revokedAt: null,
      }),
    );
    return raw;
  }

  find(raw: string): Promise<RefreshToken | null> {
    return this.tokens.findOneBy({ tokenHash: hashToken(raw) });
  }

  async revoke(token: RefreshToken): Promise<void> {
    await this.tokens.update({ id: token.id, revokedAt: IsNull() }, { revokedAt: new Date() });
  }

  /** Used when a revoked token is presented again: assume it leaked, end every session. */
  async revokeAllForUser(userId: string): Promise<void> {
    await this.tokens.update({ userId, revokedAt: IsNull() }, { revokedAt: new Date() });
  }
}
