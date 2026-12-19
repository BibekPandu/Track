import { Body, Controller, Get, HttpCode, Ip, Post, Req, Res } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';
import { type AuthUser, CurrentUser, Public } from '../../common/decorators/auth.decorators.js';
import { ResponseMessage } from '../../common/envelope/response-message.decorator.js';
import type { Env } from '../../config/env.schema.js';
import { AuthService } from './auth.service.js';
import {
  ChangePasswordDto,
  CompleteSignupDto,
  IdentifierDto,
  LoginDto,
  PhoneDto,
  ResetPasswordDto,
  VerifyResetOtpDto,
  VerifySignupOtpDto,
} from './dto/auth.dto.js';
import { SessionService } from './session.service.js';

const MINUTE = 60_000;

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  // --- login and session ---

  @Public()
  @Throttle({ default: { limit: 10, ttl: MINUTE } })
  @Post('login')
  @HttpCode(200)
  @ResponseMessage('Logged in successfully.')
  async login(
    @Body() dto: LoginDto,
    @Ip() ip: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.auth.login(dto, { ip, userAgent: req.get('user-agent') });
    this.setCookie(res, result.refreshToken);
    return result;
  }

  @Public()
  @Throttle({ default: { limit: 30, ttl: MINUTE } })
  @Post('refresh')
  @HttpCode(200)
  @ResponseMessage('Session refreshed.')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    try {
      const result = await this.sessions.refresh(this.readRefreshToken(req));
      if (result.refreshToken) this.setCookie(res, result.refreshToken);
      return result;
    } catch (error) {
      this.clearCookie(res);
      throw error;
    }
  }

  /** Public on purpose: a client whose access token has expired must still be able to sign out. */
  @Public()
  @Post('logout')
  @HttpCode(200)
  @ResponseMessage('Logged out.')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.sessions.end(this.readRefreshToken(req));
    this.clearCookie(res);
  }

  @Post('logout-all')
  @HttpCode(200)
  @ResponseMessage('Logged out on all devices.')
  async logoutAll(@CurrentUser() user: AuthUser, @Res({ passthrough: true }) res: Response) {
    await this.auth.logoutAll(user.id);
    this.clearCookie(res);
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    const { id, email, phone, name, role, permissions } = user;
    return { user: { id, email, phone, name, role, permissions } };
  }

  // --- customer signup (phone) ---

  @Public()
  @Throttle({ default: { limit: 5, ttl: 15 * MINUTE } })
  @Post('signup/request-otp')
  @HttpCode(202)
  @ResponseMessage('A verification code has been sent.')
  async requestSignupCode(@Body() dto: PhoneDto, @Ip() ip: string) {
    await this.auth.requestSignupCode(dto.phone, ip);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 15 * MINUTE } })
  @Post('signup/verify-otp')
  @HttpCode(200)
  @ResponseMessage('Code verified.')
  verifySignupCode(@Body() dto: VerifySignupOtpDto) {
    return this.auth.verifySignupCode(dto);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 15 * MINUTE } })
  @Post('signup')
  @ResponseMessage('Account created.')
  async completeSignup(
    @Body() dto: CompleteSignupDto,
    @Ip() ip: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.auth.completeSignup(dto, { ip, userAgent: req.get('user-agent') });
    this.setCookie(res, result.refreshToken);
    return result;
  }

  // --- forgot password (email for admins and staff, phone for customers) ---

  @Public()
  @Throttle({ default: { limit: 5, ttl: 15 * MINUTE } })
  @Post('forgot-password/request-otp')
  @HttpCode(200)
  @ResponseMessage('If the account is eligible, a verification code has been sent.')
  async requestResetCode(@Body() dto: IdentifierDto, @Ip() ip: string) {
    await this.auth.requestResetCode(dto, ip);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 15 * MINUTE } })
  @Post('forgot-password/verify-otp')
  @HttpCode(200)
  @ResponseMessage('Code verified.')
  verifyResetCode(@Body() dto: VerifyResetOtpDto) {
    return this.auth.verifyResetCode(dto);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 15 * MINUTE } })
  @Post('forgot-password/reset')
  @HttpCode(200)
  @ResponseMessage('Password updated. Please sign in.')
  async resetPassword(@Body() dto: ResetPasswordDto) {
    await this.auth.resetPassword(dto);
  }

  @Throttle({ default: { limit: 5, ttl: 15 * MINUTE } })
  @Post('password/change')
  @HttpCode(200)
  @ResponseMessage('Password changed. Please sign in again.')
  async changePassword(
    @CurrentUser() user: AuthUser,
    @Body() dto: ChangePasswordDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.auth.changePassword(user.id, dto);
    this.clearCookie(res);
  }

  // --- refresh-token transport: HttpOnly cookie (web) or X-Refresh-Token header (mobile) ---

  private readRefreshToken(req: Request): string | undefined {
    const cookies = req.cookies as Record<string, string | undefined>;
    return cookies[this.config.get('COOKIE_NAME', { infer: true })] ?? req.get('x-refresh-token');
  }

  private cookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.config.get('COOKIE_SECURE', { infer: true }),
      sameSite: this.config.get('COOKIE_SAME_SITE', { infer: true }),
      domain: this.config.get('COOKIE_DOMAIN', { infer: true }),
      path: '/api/v1/auth',
    };
  }

  private setCookie(res: Response, token: string): void {
    res.cookie(this.config.get('COOKIE_NAME', { infer: true }), token, {
      ...this.cookieOptions(),
      maxAge: this.config.get('REFRESH_TOKEN_TTL_SECONDS', { infer: true }) * 1000,
    });
  }

  private clearCookie(res: Response): void {
    res.clearCookie(this.config.get('COOKIE_NAME', { infer: true }), this.cookieOptions());
  }
}
