import { HttpException } from '@nestjs/common';
import { type ErrorCode, errorCatalog } from './error-catalog.js';
import type { FieldError } from './validation-normalizer.js';

export interface ErrorDetails {
  /** Per-input problems, for `VALIDATION_ERROR`. */
  fields?: FieldError[];
  /** Help for developers. Only ever added in development. */
  hint?: string;
}

export interface ApiExceptionOverrides {
  /** Replaces the catalog message, for example to name a specific rule. */
  message?: string;
  details?: ErrorDetails;
}

/** The only way feature code reports an error a client can see. The code must be in the catalog. */
export class ApiException extends HttpException {
  readonly code: ErrorCode;
  readonly details?: ErrorDetails;

  constructor(code: ErrorCode, overrides: ApiExceptionOverrides = {}) {
    const entry = errorCatalog[code];
    super({ code, message: overrides.message ?? entry.message }, entry.statusCode);
    this.code = code;
    this.details = overrides.details;
  }
}
