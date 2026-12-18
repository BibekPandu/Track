import { createParamDecorator, type ExecutionContext, SetMetadata } from '@nestjs/common';

/** The signed-in caller, set on the request by JwtAuthGuard. */
export interface AuthUser {
  id: string;
  sessionId: string;
  email: string | null;
  phone: string | null;
  name: string;
  role: string;
  permissions: string[];
}

export const IS_PUBLIC_KEY = 'isPublic';
/** Opts a route out of the global JWT guard. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const PERMISSIONS_KEY = 'requiredPermissions';
/** The caller needs all of these permissions (the ADMIN role has every permission). */
export const RequirePermissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<{ user: AuthUser }>().user,
);
