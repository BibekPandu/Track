import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { ApiException } from '../../common/errors/api-exception.js';
import type { Env } from '../../config/env.schema.js';
import type { OtpPurpose } from '../../generated/prisma/client.js';
import { MessagingService } from '../messaging/messaging.service.js';
import { AuthRepository } from './auth.repository.js';

@Injectable()
export class OtpService {
  constructor(
    private readonly repo: AuthRepository,
    private readonly messaging: MessagingService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /**
   * Creates a code for `target`. It is delivered only when `deliver` is true, so
   * password recovery can look identical for accounts that do not exist.
   */
  async issue(
    target: string,
    purpose: OtpPurpose,
    options: { deliver: boolean; userId?: string; ip?: string },
  ): Promise<void> {
    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    await this.repo.createOtp(
      { target, purpose, codeHash: this.hash(code), userId: options.userId, ip: options.ip },
      {
        ttlSeconds: this.config.get('OTP_TTL_SECONDS', { infer: true }),
        maxAttempts: this.config.get('OTP_MAX_ATTEMPTS', { infer: true }),
        cooldownSeconds: this.config.get('OTP_COOLDOWN_SECONDS', { infer: true }),
        perTarget: this.config.get('OTP_DAILY_LIMIT_PER_TARGET', { infer: true }),
        perIp: this.config.get('OTP_DAILY_LIMIT_PER_IP', { infer: true }),
      },
    );
    if (options.deliver) this.messaging.sendCode(target, code);
  }

  /** Checks a submitted code and returns the id of the verified row. */
  async verify(target: string, purpose: OtpPurpose, code: string): Promise<string> {
    const row = await this.repo.findPendingOtp(target, purpose);
    if (!row) throw new ApiException('OTP_INVALID');
    if (row.expiresAt <= new Date()) throw new ApiException('OTP_EXPIRED');
    if (!(await this.repo.takeOtpAttempt(row.id, row.maxAttempts))) throw new ApiException('OTP_TOO_MANY_ATTEMPTS');
    if (!timingSafeEqual(Buffer.from(this.hash(code)), Buffer.from(row.codeHash))) throw new ApiException('OTP_INVALID');
    if (!(await this.repo.markOtpVerified(row.id))) throw new ApiException('OTP_INVALID');
    return row.id;
  }

  private hash(code: string): string {
    return createHmac('sha256', this.config.get('OTP_HMAC_SECRET', { infer: true })).update(code).digest('hex');
  }
}
