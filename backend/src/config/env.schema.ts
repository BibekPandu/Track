import { z } from 'zod';

const secret = z.string().min(32, 'must be at least 32 characters');
const seconds = z.coerce.number().int().positive();
const bool = z.enum(['true', 'false']).transform((v) => v === 'true');
const origins = z
  .string()
  .transform((v) => v.split(',').map((o) => o.trim()).filter(Boolean))
  .pipe(z.array(z.url()).min(1));

// The app fails at startup when the environment does not match this schema.
export const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().positive().default(3000),
    APP_ORIGINS: origins,
    DATABASE_URL: z.url(),

    JWT_ACCESS_SECRET: secret,
    JWT_PURPOSE_SECRET: secret,
    OTP_HMAC_SECRET: secret,

    ACCESS_TOKEN_TTL_SECONDS: seconds.default(900),
    SIGNUP_TOKEN_TTL_SECONDS: seconds.default(1200),
    RESET_TOKEN_TTL_SECONDS: seconds.default(600),
    REFRESH_TOKEN_TTL_SECONDS: seconds.default(2_592_000),
    MAX_SESSIONS_PER_USER: seconds.default(5),

    LOCKOUT_THRESHOLD: seconds.default(5),
    LOCKOUT_MINUTES: seconds.default(15),

    COOKIE_NAME: z.string().min(1).default('track_rt'),
    COOKIE_SECURE: bool.default(false),
    COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
    COOKIE_DOMAIN: z.string().optional().transform((v) => v || undefined),

    OTP_TTL_SECONDS: seconds.default(300),
    OTP_MAX_ATTEMPTS: seconds.default(5),
    OTP_COOLDOWN_SECONDS: seconds.default(60),
    OTP_DAILY_LIMIT_PER_TARGET: seconds.default(5),
    OTP_DAILY_LIMIT_PER_IP: seconds.default(20),

    SMS_PROVIDER: z.enum(['console', 'memory']).default('console'),
    EMAIL_PROVIDER: z.enum(['console', 'memory']).default('console'),
  })
  .superRefine((env, ctx) => {
    const secrets = [env.JWT_ACCESS_SECRET, env.JWT_PURPOSE_SECRET, env.OTP_HMAC_SECRET];
    if (new Set(secrets).size !== secrets.length) {
      ctx.addIssue({ code: 'custom', message: 'auth secrets must all be different' });
    }
    if (env.NODE_ENV === 'production') {
      // Until a real provider (SMS gateway, SMTP) is added, production must not start.
      ctx.addIssue({
        code: 'custom',
        message:
          'no real SMS/email provider is configured yet: console and memory delivery are not allowed in production',
      });
      if (!env.COOKIE_SECURE) {
        ctx.addIssue({ code: 'custom', message: 'COOKIE_SECURE must be true in production' });
      }
    }
    if (env.NODE_ENV !== 'test' && (env.SMS_PROVIDER === 'memory' || env.EMAIL_PROVIDER === 'memory')) {
      ctx.addIssue({ code: 'custom', message: 'memory SMS/email providers are for tests only' });
    }
    if (env.COOKIE_SAME_SITE === 'none' && !env.COOKIE_SECURE) {
      ctx.addIssue({ code: 'custom', message: 'COOKIE_SAME_SITE=none requires COOKIE_SECURE=true' });
    }
  });

export type Env = z.infer<typeof envSchema>;
