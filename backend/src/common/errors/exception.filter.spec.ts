import type { ArgumentsHost } from '@nestjs/common';
import { Logger } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import type { Env } from '../../config/env.schema.js';
import { ApiException } from './api-exception.js';
import { AllExceptionsFilter, type ErrorBody } from './exception.filter.js';

function run(exception: unknown, options: { env?: string; locals?: Record<string, unknown>; sentId?: string } = {}) {
  const config = { get: () => options.env ?? 'test' } as unknown as ConfigService<Env, true>;
  const res = {
    headersSent: false,
    locals: { ...options.locals },
    setHeader: vi.fn(),
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  };
  const req = {
    method: 'POST',
    originalUrl: '/api/v1/auth/login?token=secret',
    path: '/api/v1/auth/login',
    get: (name: string) => (name === 'x-request-id' ? options.sentId : undefined),
  };
  const host = { switchToHttp: () => ({ getRequest: () => req, getResponse: () => res }) } as unknown as ArgumentsHost;
  new AllExceptionsFilter(config).catch(exception, host);
  return { res, status: res.status.mock.calls[0]?.[0] as number, body: res.json.mock.calls[0]?.[0] as ErrorBody };
}

beforeAll(() => Logger.overrideLogger(false));

describe('AllExceptionsFilter', () => {
  it('writes the standard error body', () => {
    const { status, body } = run(new ApiException('TOKEN_INVALID'), { locals: { requestId: 'req-12345678' } });
    expect(status).toBe(401);
    expect(body).toEqual({
      success: false,
      statusCode: 401,
      statusName: 'Unauthorized',
      code: 'TOKEN_INVALID',
      message: 'Your session has expired. Please sign in again.',
      details: null,
      requestId: 'req-12345678',
      timestamp: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/),
      path: '/api/v1/auth/login', // no query string: it could hold a token
    });
  });

  it('uses a message override and field details when given', () => {
    const fields = [{ field: 'email', message: 'Email must be a valid email address' }];
    const { body } = run(new ApiException('VALIDATION_ERROR', { details: { fields } }));
    expect(body.message).toBe('Request validation failed.');
    expect(body.details).toEqual({ fields });
    expect(run(new ApiException('PASSWORD_TOO_WEAK', { message: 'The password is too short.' })).body.message).toBe(
      'The password is too short.',
    );
  });

  it('turns a stopped database into a 503 and adds a hint only in development', () => {
    const down = Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:5433'), { code: 'ECONNREFUSED', name: 'PrismaClientKnownRequestError' });
    const development = run(down, { env: 'development' });
    expect(development.status).toBe(503);
    expect(development.body.code).toBe('SERVICE_UNAVAILABLE');
    expect(development.body.details).toEqual({ hint: 'The database is unreachable. Start it with: npm run db:up' });

    const production = run(down, { env: 'production' });
    expect(production.body.details).toBeNull();
    expect(JSON.stringify(production.body)).not.toMatch(/5433|127\.0\.0\.1|ECONNREFUSED/);
  });

  it('never leaks the message of an unexpected error', () => {
    const { status, body } = run(new Error('select * from users where password = x'));
    expect(status).toBe(500);
    expect(body.code).toBe('INTERNAL_ERROR');
    expect(JSON.stringify(body)).not.toContain('select');
  });

  it('reuses a safe request id sent by the caller and replaces an unsafe one', () => {
    const safe = run(new ApiException('NOT_FOUND'), { sentId: 'client-id-12345' });
    expect(safe.body.requestId).toBe('client-id-12345');
    expect(safe.res.setHeader).toHaveBeenCalledWith('x-request-id', 'client-id-12345');

    const unsafe = run(new ApiException('NOT_FOUND'), { sentId: 'bad id\r\nx: y' });
    expect(unsafe.body.requestId).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('does nothing when the response has already started', () => {
    const config = { get: () => 'test' } as unknown as ConfigService<Env, true>;
    const res = { headersSent: true, status: vi.fn(), json: vi.fn() };
    const host = { switchToHttp: () => ({ getRequest: () => ({}), getResponse: () => res }) } as unknown as ArgumentsHost;
    new AllExceptionsFilter(config).catch(new Error('late'), host);
    expect(res.json).not.toHaveBeenCalled();
  });
});
