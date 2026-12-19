export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://track:track@localhost:5433/track_test?schema=public';

/** Environment for the app under test. Set before AppModule is imported. */
export const testEnv = {
  NODE_ENV: 'test',
  APP_ORIGINS: 'http://localhost:3001',
  DATABASE_URL: TEST_DATABASE_URL,
  JWT_ACCESS_SECRET: 'e2e-access-secret-0000000000000000',
  JWT_PURPOSE_SECRET: 'e2e-purpose-secret-000000000000000',
  OTP_HMAC_SECRET: 'e2e-otp-secret-0000000000000000000',
  COOKIE_SECURE: 'false',
  OTP_COOLDOWN_SECONDS: '1',
  OTP_DAILY_LIMIT_PER_TARGET: '50',
  OTP_DAILY_LIMIT_PER_IP: '1000',
  SMS_PROVIDER: 'memory',
  EMAIL_PROVIDER: 'memory',
};
