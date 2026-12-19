import { BadRequestException, ForbiddenException, HttpException, NotFoundException } from '@nestjs/common';
import { ThrottlerException } from '@nestjs/throttler';
import { ApiException } from './api-exception.js';
import { DB_DEV_HINT, mapError } from './error-mapper.js';

const prismaError = (code: string, message = 'boom') =>
  Object.assign(new Error(message), { name: 'PrismaClientKnownRequestError', code });

describe('mapError', () => {
  it.each([
    ['database refused the connection (driver code)', prismaError('ECONNREFUSED'), 'SERVICE_UNAVAILABLE', 503],
    ['Prisma cannot reach the server', prismaError('P1001'), 'SERVICE_UNAVAILABLE', 503],
    ['Prisma timed out', prismaError('P1008'), 'SERVICE_UNAVAILABLE', 503],
    [
      'a wrapped connection error',
      Object.assign(new Error('x'), { name: 'PrismaClientKnownRequestError', cause: { code: 'ECONNREFUSED' } }),
      'SERVICE_UNAVAILABLE',
      503,
    ],
    [
      'Prisma initialization failure',
      Object.assign(new Error('x'), { name: 'PrismaClientInitializationError' }),
      'SERVICE_UNAVAILABLE',
      503,
    ],
    [
      'a Prisma message about an unreachable server',
      Object.assign(new Error("Can't reach database server at localhost:5433"), { name: 'PrismaClientKnownRequestError' }),
      'SERVICE_UNAVAILABLE',
      503,
    ],
    ['a missing record', prismaError('P2025'), 'NOT_FOUND', 404],
    ['a unique violation', prismaError('P2002'), 'CONFLICT', 409],
    ['a foreign key violation', prismaError('P2003'), 'CONFLICT', 409],
    ['a transaction conflict', prismaError('P2034'), 'CONFLICT', 409],
    ['invalid JSON', Object.assign(new Error('x'), { type: 'entity.parse.failed', status: 400 }), 'MALFORMED_JSON', 400],
    ['a body that is too large', Object.assign(new Error('x'), { type: 'entity.too.large', status: 413 }), 'PAYLOAD_TOO_LARGE', 413],
    ['an unsupported encoding', Object.assign(new Error('x'), { type: 'encoding.unsupported', status: 415 }), 'UNSUPPORTED_CONTENT_ENCODING', 415],
    ['an unknown route', new NotFoundException('Cannot GET /x'), 'ROUTE_NOT_FOUND', 404],
    ['the throttler', new ThrottlerException(), 'RATE_LIMITED', 429],
    ['the CSRF check', new ForbiddenException('Cross-origin request rejected'), 'CSRF_ORIGIN_REJECTED', 403],
    ['a plain bad request', new BadRequestException('nope'), 'VALIDATION_ERROR', 400],
    ['a plain 500 HttpException', new HttpException('x', 500), 'INTERNAL_ERROR', 500],
    ['an unknown error', new TypeError('cannot read x of undefined'), 'INTERNAL_ERROR', 500],
    ['a thrown string', 'oops', 'INTERNAL_ERROR', 500],
  ])('maps %s', (_name, error, code, status) => {
    const { exception } = mapError(error);
    expect(exception.code).toBe(code);
    expect(exception.getStatus()).toBe(status);
  });

  it('keeps an ApiException as it is, with its details', () => {
    const original = new ApiException('VALIDATION_ERROR', { details: { fields: [{ field: 'a', message: 'A is required' }] } });
    expect(mapError(original).exception).toBe(original);
  });

  it('gives the database outage a hint for development and a reason for the log, never the connection string', () => {
    const mapped = mapError(Object.assign(prismaError('ECONNREFUSED', 'connect ECONNREFUSED 127.0.0.1:5433')));
    expect(mapped.devHint).toBe(DB_DEV_HINT);
    expect(mapped.reason).toBe('database unreachable (ECONNREFUSED)');
    expect(mapped.exception.message).not.toMatch(/5433|127\.0\.0\.1|localhost/);
  });
});
