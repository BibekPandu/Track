import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env.schema.js';

/**
 * Delivers one-time codes. `console` prints them to the backend log (development only;
 * env validation refuses to start production with it) and `memory` keeps them for tests.
 * A real SMS gateway or SMTP provider is added here.
 */
@Injectable()
export class MessagingService {
  private readonly logger = new Logger(MessagingService.name);
  /** Messages captured by the `memory` provider. */
  readonly outbox: { to: string; code: string }[] = [];

  constructor(private readonly config: ConfigService<Env, true>) {}

  sendCode(to: string, code: string): void {
    const isEmail = to.includes('@');
    const provider = this.config.get(isEmail ? 'EMAIL_PROVIDER' : 'SMS_PROVIDER', { infer: true });
    if (provider === 'memory') {
      this.outbox.push({ to, code });
    } else {
      this.logger.warn(`[dev ${isEmail ? 'email' : 'sms'}] verification code for ${to}: ${code}`);
    }
  }
}
