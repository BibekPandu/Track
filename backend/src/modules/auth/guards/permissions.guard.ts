import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { type AuthUser, PERMISSIONS_KEY } from '../../../common/decorators/auth.decorators.js';
import { ApiException } from '../../../common/errors/api-exception.js';

/** Global guard: enforces `@RequirePermissions()`. Runs after JwtAuthGuard. */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[] | undefined>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length) return true;
    const { user } = context.switchToHttp().getRequest<{ user?: AuthUser }>();
    if (user?.role === 'ADMIN' || (user && required.every((p) => user.permissions.includes(p)))) return true;
    throw new ApiException('PERMISSION_FORBIDDEN');
  }
}
