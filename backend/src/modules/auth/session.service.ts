import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { ApiException } from '../../common/errors/api-exception.js';
import type { Env } from '../../config/env.schema.js';
import { AuthRepository, type UserWithRole } from './auth.repository.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { TokenService } from './token.service.js';

export interface ClientInfo {
  ip?: string;
  userAgent?: string;
  deviceName?: string;
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: UserResponseDto;
}

export interface RefreshResult {
  accessToken: string;
  expiresIn: number;
  /** Absent when a just-rotated token is replayed inside the grace window. */
  refreshToken?: string;
}

// Two tabs can refresh with the same token at once. Inside this window the loser still gets
// an access token; after it, a replayed token is treated as stolen.
const REFRESH_GRACE_MS = 5000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');
const newRefreshToken = (sessionId: string) => `${sessionId}.${randomBytes(32).toString('hex')}`;

@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);

  constructor(
    private readonly repo: AuthRepository,
    private readonly tokens: TokenService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async start(user: UserWithRole, client: ClientInfo): Promise<LoginResult> {
    const id = randomUUID();
    const refreshToken = newRefreshToken(id);
    await this.repo.createSession(
      { id, userId: user.id, refreshHash: sha256(refreshToken), expiresAt: this.expiry(), ...client },
      this.config.get('MAX_SESSIONS_PER_USER', { infer: true }),
    );
    return {
      ...this.tokens.signAccess({ sub: user.id, sid: id, tokenVersion: user.tokenVersion }),
      refreshToken,
      user: UserResponseDto.from(user),
    };
  }

  async refresh(token: string | undefined): Promise<RefreshResult> {
    const session = await this.find(token);
    if (!token || !session || session.revokedAt || session.expiresAt <= new Date() || !session.user.isActive) {
      throw new ApiException('TOKEN_INVALID');
    }
    const access = this.tokens.signAccess({
      sub: session.userId,
      sid: session.id,
      tokenVersion: session.user.tokenVersion,
    });
    const hash = sha256(token);

    if (hash === session.refreshHash) {
      const refreshToken = newRefreshToken(session.id);
      if (await this.repo.rotateSession(session.id, hash, sha256(refreshToken), this.expiry())) {
        return { ...access, refreshToken };
      }
      // Lost the race to a parallel request with the same token.
      const fresh = await this.repo.findSession(session.id);
      if (fresh && !fresh.revokedAt && fresh.prevRefreshHash === hash) return access;
      throw new ApiException('TOKEN_INVALID');
    }

    if (hash === session.prevRefreshHash && session.rotatedAt) {
      if (Date.now() - session.rotatedAt.getTime() < REFRESH_GRACE_MS) return access;
      this.logger.warn(`Refresh token reuse detected; revoking all sessions of user ${session.userId}`);
      await this.repo.revokeAllSessions(session.userId);
    }
    throw new ApiException('TOKEN_INVALID');
  }

  /** Revokes the session a refresh token belongs to. Unknown tokens are ignored. */
  async end(token: string | undefined): Promise<void> {
    const session = await this.find(token);
    if (!token || !session) return;
    const hash = sha256(token);
    if (hash === session.refreshHash || hash === session.prevRefreshHash) {
      await this.repo.revokeSession(session.id);
    }
  }

  private async find(token: string | undefined) {
    const id = token?.split('.')[0];
    return id && UUID.test(id) ? this.repo.findSession(id) : null;
  }

  private expiry(): Date {
    return new Date(Date.now() + this.config.get('REFRESH_TOKEN_TTL_SECONDS', { infer: true }) * 1000);
  }
}
