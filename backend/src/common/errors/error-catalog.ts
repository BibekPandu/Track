import { authErrorCodes } from './auth.codes.js';
import { otpErrorCodes } from './otp.codes.js';
import { systemErrorCodes } from './system.codes.js';

/**
 * The one list of error codes the API can return. A feature adds `<feature>.codes.ts`
 * and spreads it in here. `docs/ERROR_CODES.md` is generated from this object.
 */
export const errorCatalog = {
  ...systemErrorCodes,
  ...authErrorCodes,
  ...otpErrorCodes,
} as const;

export type ErrorCode = keyof typeof errorCatalog;

export const isErrorCode = (value: unknown): value is ErrorCode =>
  typeof value === 'string' && Object.hasOwn(errorCatalog, value);
