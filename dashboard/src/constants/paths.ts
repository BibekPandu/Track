/** Dashboard route paths: never hard-code these in components or hooks. */
export const PATHS = {
  HOME: "/",
  ACCOUNT: "/account",
  LOGIN: "/login",
  FORGOT_PASSWORD: "/forgot-password",
} as const;

/** Reachable without a session. A signed-in user opening one is redirected home. */
export const PUBLIC_PATHS: readonly string[] = [PATHS.LOGIN, PATHS.FORGOT_PASSWORD];

/** True for a public path or any sub-route beneath it. */
export const isPublicPath = (pathname: string): boolean =>
  PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
