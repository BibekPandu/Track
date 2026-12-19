import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiException } from '../../common/errors/api-exception.js';
import { PasswordHashService } from '../../common/password/password-hash.service.js';
import type { Env } from '../../config/env.schema.js';
import { AuthRepository } from './auth.repository.js';
import type {
  ChangePasswordDto,
  CompleteSignupDto,
  IdentifierDto,
  LoginDto,
  ResetPasswordDto,
  VerifyResetOtpDto,
  VerifySignupOtpDto,
} from './dto/auth.dto.js';
import { OtpService } from './otp.service.js';
import { type ClientInfo, type LoginResult, SessionService } from './session.service.js';
import { TokenService } from './token.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly repo: AuthRepository,
    private readonly passwords: PasswordHashService,
    private readonly otp: OtpService,
    private readonly tokens: TokenService,
    private readonly sessions: SessionService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  // --- login: email for admins and staff, phone for customers ---

  async login(dto: LoginDto, client: ClientInfo): Promise<LoginResult> {
    const user = await this.findByIdentifier(dto);
    const usable =
      user &&
      user.isActive &&
      !(user.lockUntil && user.lockUntil > new Date()) &&
      !(dto.email && user.role.key === 'CUSTOMER');
    if (!usable) {
      await this.passwords.verifyDummy(dto.password);
      throw new ApiException('INVALID_CREDENTIALS');
    }
    if (!(await this.passwords.verify(user.passwordHash, dto.password))) {
      await this.repo.recordFailedLogin(
        user.id,
        this.config.get('LOCKOUT_THRESHOLD', { infer: true }),
        this.config.get('LOCKOUT_MINUTES', { infer: true }),
      );
      throw new ApiException('INVALID_CREDENTIALS');
    }
    if (user.failedLoginAttempts > 0 || user.lockUntil) await this.repo.clearFailedLogins(user.id);
    return this.sessions.start(user, { ...client, deviceName: dto.deviceName });
  }

  // --- customer signup: phone -> code -> account ---

  async requestSignupCode(phone: string, ip?: string): Promise<void> {
    if (await this.repo.findUserByPhone(phone)) throw new ApiException('PHONE_ALREADY_REGISTERED');
    await this.otp.issue(phone, 'SIGNUP', { deliver: true, ip });
  }

  async verifySignupCode(dto: VerifySignupOtpDto) {
    const otpId = await this.otp.verify(dto.phone, 'SIGNUP', dto.code);
    const { token, expiresIn } = this.tokens.signOtpToken(otpId, 'signup');
    return { signupToken: token, expiresIn };
  }

  async completeSignup(dto: CompleteSignupDto, client: ClientInfo): Promise<LoginResult> {
    const otpId = this.tokens.verifyOtpToken(dto.signupToken, 'signup');
    const passwordHash = await this.passwords.hashNew(dto.password);
    const user = await this.repo.createCustomerFromOtp(otpId, dto.name, passwordHash);
    return this.sessions.start(user, { ...client, deviceName: dto.deviceName });
  }

  // --- forgot password: identifier -> code -> new password ---

  async requestResetCode(dto: IdentifierDto, ip?: string): Promise<void> {
    const user = await this.findByIdentifier(dto);
    // Admins and staff recover by email, customers by phone.
    const eligible = Boolean(user?.isActive && (user.role.key === 'CUSTOMER') === Boolean(dto.phone));
    await this.otp.issue((dto.email ?? dto.phone)!, 'RESET_PASSWORD', {
      deliver: eligible,
      userId: eligible ? user?.id : undefined,
      ip,
    });
  }

  async verifyResetCode(dto: VerifyResetOtpDto) {
    this.assertOneIdentifier(dto);
    const otpId = await this.otp.verify((dto.email ?? dto.phone)!, 'RESET_PASSWORD', dto.code);
    const { token, expiresIn } = this.tokens.signOtpToken(otpId, 'reset');
    return { resetToken: token, expiresIn };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<void> {
    const otpId = this.tokens.verifyOtpToken(dto.resetToken, 'reset');
    await this.repo.resetPasswordFromOtp(otpId, await this.passwords.hashNew(dto.password));
  }

  // --- signed-in password change ---

  async changePassword(userId: string, dto: ChangePasswordDto): Promise<void> {
    const user = await this.repo.findUserById(userId);
    if (!user) throw new ApiException('TOKEN_INVALID');
    if (!(await this.passwords.verify(user.passwordHash, dto.currentPassword))) {
      throw new ApiException('CURRENT_PASSWORD_INVALID');
    }
    if (dto.currentPassword.normalize('NFC') === dto.newPassword.normalize('NFC')) {
      throw new ApiException('PASSWORD_MUST_DIFFER');
    }
    await this.repo.changePassword(userId, await this.passwords.hashNew(dto.newPassword));
  }

  logoutAll(userId: string): Promise<void> {
    return this.repo.revokeAllSessions(userId);
  }

  private findByIdentifier(dto: IdentifierDto) {
    this.assertOneIdentifier(dto);
    return dto.email ? this.repo.findUserByEmail(dto.email) : this.repo.findUserByPhone(dto.phone!);
  }

  private assertOneIdentifier(dto: IdentifierDto): void {
    if (Boolean(dto.email) === Boolean(dto.phone)) {
      throw new ApiException('VALIDATION_ERROR', {
        details: { fields: [{ field: dto.email ? 'phone' : 'email', message: 'Provide either an email or a phone number, not both' }] },
      });
    }
  }
}
