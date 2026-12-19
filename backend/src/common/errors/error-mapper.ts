import { HttpException } from '@nestjs/common';
import { ApiException } from './api-exception.js';
import type { ErrorCode } from './error-catalog.js';

export interface MappedError {
  exception: ApiException;
  /** What actually went wrong, for the server log only. Never sent to the client. */
  reason?: string;
  /** Extra help that is added to the response in development only. */
  devHint?: string;
}

const DB_UNREACHABLE_CODES = new Set([
  'P1001', // Prisma: cannot reach the database server
  'P1002', // Prisma: database server timed out
  'P1008', // Prisma: operation timed out
  'P1017', // Prisma: server closed the connection
  'ECONNREFUSED',
  'ECONNRESET',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EAI_AGAIN',
  '57P01', // PostgreSQL: terminating connection (admin shutdown)
]);
const DB_UNREACHABLE_MESSAGE =
  /can't reach database server|econnrefused|connection terminated|timeout exceeded when trying to connect|terminating connection/i;

export const DB_DEV_HINT = 'The database is unreachable. Start it with: npm run db:up';

/** Yields the error and the errors it wraps (`cause`, and Prisma's driver-adapter cause). */
function* chain(error: unknown): Generator<Record<string, unknown>> {
  let current: unknown = error;
  for (let depth = 0; depth < 5 && typeof current === 'object' && current !== null; depth++) {
    const record = current as Record<string, unknown>;
    yield record;
    const meta = record.meta as { driverAdapterError?: unknown } | undefined;
    current = record.cause ?? meta?.driverAdapterError;
  }
}

function isDatabaseUnreachable(error: unknown): boolean {
  for (const item of chain(error)) {
    if (typeof item.code === 'string' && DB_UNREACHABLE_CODES.has(item.code)) return true;
    if (item.name === 'PrismaClientInitializationError') return true;
    if (typeof item.message === 'string' && String(item.name).startsWith('PrismaClient') && DB_UNREACHABLE_MESSAGE.test(item.message)) {
      return true;
    }
  }
  return false;
}

const PRISMA_CODES: Record<string, ErrorCode> = {
  P2025: 'NOT_FOUND', // record to update or delete does not exist
  P2002: 'CONFLICT', // unique constraint
  P2003: 'CONFLICT', // foreign key constraint
  P2034: 'CONFLICT', // transaction conflict, safe to retry
};

// Errors from Express's body parser carry a `type`.
const PARSER_CODES: Record<string, ErrorCode> = {
  'entity.parse.failed': 'MALFORMED_JSON',
  'entity.too.large': 'PAYLOAD_TOO_LARGE',
  'encoding.unsupported': 'UNSUPPORTED_CONTENT_ENCODING',
};

// Plain Nest exceptions (not ApiException), by status. A plain 403 is Nest's CSRF check:
// every deliberate 403 in this codebase is an ApiException.
const STATUS_CODES: Record<number, ErrorCode> = {
  401: 'TOKEN_INVALID',
  403: 'CSRF_ORIGIN_REJECTED',
  404: 'ROUTE_NOT_FOUND',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  415: 'UNSUPPORTED_CONTENT_ENCODING',
  429: 'RATE_LIMITED',
  503: 'SERVICE_UNAVAILABLE',
};

const reasonOf = (error: unknown) => (error instanceof Error ? error.message.split('\n').find(Boolean) : String(error));

/** Turns anything that was thrown into an ApiException with a catalog code. */
export function mapError(error: unknown): MappedError {
  if (error instanceof ApiException) return { exception: error };

  if (isDatabaseUnreachable(error)) {
    const cause = [...chain(error)].map((item) => item.code).find((code) => typeof code === 'string');
    return {
      exception: new ApiException('SERVICE_UNAVAILABLE'),
      reason: `database unreachable${cause ? ` (${String(cause)})` : ''}`,
      devHint: DB_DEV_HINT,
    };
  }

  for (const item of chain(error)) {
    const prismaCode = typeof item.code === 'string' ? PRISMA_CODES[item.code] : undefined;
    if (prismaCode) return { exception: new ApiException(prismaCode), reason: `database error ${String(item.code)}` };
    const parserCode = typeof item.type === 'string' ? PARSER_CODES[item.type] : undefined;
    if (parserCode) return { exception: new ApiException(parserCode) };
  }

  if (error instanceof HttpException) {
    const status = error.getStatus();
    const code = STATUS_CODES[status] ?? (status >= 500 ? 'INTERNAL_ERROR' : 'VALIDATION_ERROR');
    return { exception: new ApiException(code), reason: status >= 500 ? reasonOf(error) : undefined };
  }

  return { exception: new ApiException('INTERNAL_ERROR'), reason: reasonOf(error) };
}
