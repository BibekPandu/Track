/** API paths proxied by Next.js (`/api/v1/*` -> backend). Components never write URLs directly. */
export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/v1/auth/login",
    REFRESH: "/api/v1/auth/refresh",
    LOGOUT: "/api/v1/auth/logout",
    LOGOUT_ALL: "/api/v1/auth/logout-all",
    ME: "/api/v1/auth/me",
    CHANGE_PASSWORD: "/api/v1/auth/password/change",
    FORGOT_REQUEST: "/api/v1/auth/forgot-password/request-otp",
    FORGOT_VERIFY: "/api/v1/auth/forgot-password/verify-otp",
    FORGOT_RESET: "/api/v1/auth/forgot-password/reset",
  },
  ADMIN: {
    OVERVIEW: "/api/v1/admin/overview",
  },
} as const;
