import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ApiException } from '../../common/errors/api-exception.js';
import type { Env } from '../../config/env.schema.js';

export interface AccessPayload {
  sub: string;
  sid: string;
  tokenVersion: number;
}
type OtpTokenPurpose = 'signup' | 'reset';

/** Signs and verifies the short-lived JWTs. The `purpose` claim keeps them from being swapped. */
@Injectable()
export class TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  signAccess(payload: AccessPayload): { accessToken: string; expiresIn: number } {
    const expiresIn = this.config.get('ACCESS_TOKEN_TTL_SECONDS', { infer: true });
    const accessToken = this.jwt.sign(
      { ...payload, purpose: 'access' },
      { secret: this.config.get('JWT_ACCESS_SECRET', { infer: true }), expiresIn, algorithm: 'HS256' },
    );
    return { accessToken, expiresIn };
  }

  verifyAccess(token: string): AccessPayload {
    return this.verify<AccessPayload>(token, 'access', this.config.get('JWT_ACCESS_SECRET', { infer: true }));
  }

  signOtpToken(otpId: string, purpose: OtpTokenPurpose): { token: string; expiresIn: number } {
    const expiresIn = this.config.get(
      purpose === 'signup' ? 'SIGNUP_TOKEN_TTL_SECONDS' : 'RESET_TOKEN_TTL_SECONDS',
      { infer: true },
    );
    const token = this.jwt.sign(
      { otpId, purpose },
      { secret: this.config.get('JWT_PURPOSE_SECRET', { infer: true }), expiresIn, algorithm: 'HS256' },
    );
    return { token, expiresIn };
  }

  verifyOtpToken(token: string, purpose: OtpTokenPurpose): string {
    return this.verify<{ otpId: string }>(token, purpose, this.config.get('JWT_PURPOSE_SECRET', { infer: true })).otpId;
  }

  private verify<T>(token: string, purpose: string, secret: string): T {
    try {
      const payload = this.jwt.verify<T & { purpose?: string }>(token, { secret, algorithms: ['HS256'] });
      if (payload.purpose === purpose) return payload;
    } catch {
      // expired, malformed or wrongly signed: same answer as a wrong purpose
    }
    throw new ApiException('TOKEN_INVALID');
  }
}
