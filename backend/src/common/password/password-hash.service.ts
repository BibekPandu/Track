import { Injectable, type OnModuleInit } from '@nestjs/common';
import argon2 from 'argon2';
import { randomBytes } from 'node:crypto';
import { ApiException } from '../errors/api-exception.js';
import { ARGON2_OPTIONS } from './argon2.options.js';
import { checkPasswordPolicy } from './password-policy.js';

@Injectable()
export class PasswordHashService implements OnModuleInit {
  private dummyHash = '';

  async onModuleInit() {
    this.dummyHash = await argon2.hash(randomBytes(32).toString('hex'), ARGON2_OPTIONS);
  }

  /** Validates a new password against the policy, then hashes it. */
  async hashNew(password: string): Promise<string> {
    const problem = checkPasswordPolicy(password);
    if (problem) throw new ApiException('PASSWORD_TOO_WEAK', { message: `The password ${problem}.` });
    return argon2.hash(password.normalize('NFC'), ARGON2_OPTIONS);
  }

  verify(hash: string, password: string): Promise<boolean> {
    return argon2.verify(hash, password.normalize('NFC'));
  }

  /** Spends the same time as a real check, so "no such account" is not detectable by timing. */
  async verifyDummy(password: string): Promise<false> {
    await this.verify(this.dummyHash, password);
    return false;
  }
}
