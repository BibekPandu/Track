import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { type AuthUser, IS_PUBLIC_KEY } from '../../../common/decorators/auth.decorators.js';
import { ApiException } from '../../../common/errors/api-exception.js';
import { AuthRepository } from '../auth.repository.js';
import { TokenService } from '../token.service.js';

/** Global guard: every route needs a valid access token and a live session, unless `@Public()`. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: TokenService,
    private readonly repo: AuthRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()])) {
      return true;
    }
    const req = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const token = /^Bearer (\S+)$/.exec(req.headers.authorization ?? '')?.[1];
    if (!token) throw new ApiException('TOKEN_INVALID');

    const payload = this.tokens.verifyAccess(token);
    const session = await this.repo.findSession(payload.sid);
    if (
      !session ||
      session.userId !== payload.sub ||
      session.revokedAt ||
      session.expiresAt <= new Date() ||
      !session.user.isActive ||
      session.user.tokenVersion !== payload.tokenVersion
    ) {
      throw new ApiException('TOKEN_INVALID');
    }
    req.user = {
      id: session.user.id,
      sessionId: session.id,
      email: session.user.email,
      phone: session.user.phone,
      name: session.user.name,
      role: session.user.role.key,
      permissions: session.user.role.permissions,
    };
    return true;
  }
}
