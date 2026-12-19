// Pins the response shapes described in docs/API_CONVENTIONS.md. If one of these fails, the
// contract the dashboard and the mobile app rely on has changed.
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request, { type Response } from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { PasswordHashService } from '../src/common/password/password-hash.service.js';
import { AuthRepository } from '../src/modules/auth/auth.repository.js';
import { MessagingService } from '../src/modules/messaging/messaging.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

const api = '/api/v1/auth';
let app: INestApplication<App>;
let prisma: PrismaService;
const http = () => request(app.getHttpServer());

/** Asserts the full error shape, not just the code. */
function expectError(res: Response, statusCode: number, code: string, path: string) {
  expect(res.status).toBe(statusCode);
  expect(res.headers['content-type']).toMatch(/application\/json/);
  expect(res.body).toEqual({
    success: false,
    statusCode,
    statusName: expect.any(String),
    code,
    message: expect.stringMatching(/\.$/),
    details: res.body.details ?? null,
    requestId: expect.any(String),
    timestamp: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/),
    path,
  });
  expect(res.headers['x-request-id']).toBe(res.body.requestId);
  expect(Object.keys(res.body).sort()).toEqual(
    ['code', 'details', 'message', 'path', 'requestId', 'statusCode', 'statusName', 'success', 'timestamp'],
  );
}

beforeAll(async () => {
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = module.createNestApplication();
  configureApp(app);
  await app.init();
  prisma = app.get(PrismaService);
});

afterAll(async () => {
  await app?.close();
});

beforeEach(async () => {
  app.get(MessagingService, { strict: false }).outbox.length = 0;
  await prisma.$executeRaw`TRUNCATE users, roles, sessions, otp_requests CASCADE`;
  await prisma.role.createMany({
    data: [
      { key: 'ADMIN', name: 'Administrator' },
      { key: 'CUSTOMER', name: 'Customer' },
    ],
  });
  await prisma.user.create({
    data: {
      email: 'admin@example.test',
      name: 'Test Admin',
      passwordHash: await new PasswordHashService().hashNew('Sample@12345'),
      role: { connect: { key: 'ADMIN' } },
    },
  });
});

describe('success responses', () => {
  it('login (200) carries status, message and data in one shape', async () => {
    const res = await http().post(`${api}/login`).send({ email: 'admin@example.test', password: 'Sample@12345' });
    expect(res.status).toBe(200);
    expect(Object.keys(res.body).sort()).toEqual(['data', 'message', 'statusCode', 'statusName', 'success']);
    expect(res.body).toMatchObject({
      success: true,
      statusCode: 200,
      statusName: 'OK',
      message: 'Logged in successfully.',
    });
    expect(res.body.data).toMatchObject({ accessToken: expect.any(String), expiresIn: 900 });
  });

  it('reports the real status for a created resource (201)', async () => {
    const outbox = app.get(MessagingService, { strict: false }).outbox;
    await http().post(`${api}/signup/request-otp`).send({ phone: '9812345678' }).expect(202);
    const verified = await http().post(`${api}/signup/verify-otp`).send({ phone: '+9779812345678', code: outbox[0]!.code });
    const res = await http()
      .post(`${api}/signup`)
      .send({ signupToken: verified.body.data.signupToken, name: 'Test Customer', password: 'Customer@123' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ success: true, statusCode: 201, statusName: 'Created', message: 'Account created.' });
  });

  it('reports 202 for an accepted request, and an empty result is an object', async () => {
    const res = await http().post(`${api}/signup/request-otp`).send({ phone: '9812345678' });
    expect(res.body).toMatchObject({ statusCode: 202, statusName: 'Accepted', data: {} });
  });

  it('uses a default message for a plain GET', async () => {
    const login = await http().post(`${api}/login`).send({ email: 'admin@example.test', password: 'Sample@12345' });
    const res = await http().get(`${api}/me`).set('Authorization', `Bearer ${login.body.data.accessToken}`).expect(200);
    expect(res.body).toMatchObject({ statusCode: 200, message: 'Fetched successfully.' });
  });
});

describe('error responses', () => {
  it('wrong password: 401 with a catalog message', async () => {
    const res = await http().post(`${api}/login`).send({ email: 'admin@example.test', password: 'Wrong@12345' });
    expectError(res, 401, 'INVALID_CREDENTIALS', `${api}/login`);
    expect(res.body.message).toBe('Incorrect login details. Check them and try again.');
  });

  it('validation: one entry per bad field, with friendly wording', async () => {
    const res = await http().post(`${api}/login`).send({ email: 'not-an-email', password: '', role: 'ADMIN' });
    expectError(res, 400, 'VALIDATION_ERROR', `${api}/login`);
    expect(res.body.message).toBe('Request validation failed.');
    expect(res.body.details.fields).toEqual(
      expect.arrayContaining([
        { field: 'email', message: 'Email must be a valid email address' },
        { field: 'password', message: 'Password is required' },
        { field: 'role', message: 'Role is not allowed' },
      ]),
    );
  });

  it('sending both email and phone names the field', async () => {
    const res = await http()
      .post(`${api}/login`)
      .send({ email: 'admin@example.test', phone: '9812345678', password: 'Sample@12345' });
    expectError(res, 400, 'VALIDATION_ERROR', `${api}/login`);
    expect(res.body.details.fields).toHaveLength(1);
  });

  it('no token: 401 TOKEN_INVALID', async () => {
    expectError(await http().get(`${api}/me`), 401, 'TOKEN_INVALID', `${api}/me`);
  });

  it('unknown route: 404 ROUTE_NOT_FOUND', async () => {
    expectError(await http().get('/api/v1/nope'), 404, 'ROUTE_NOT_FOUND', '/api/v1/nope');
  });

  it('broken JSON: 400 MALFORMED_JSON', async () => {
    const res = await http().post(`${api}/login`).set('Content-Type', 'application/json').send('{"email": ');
    expectError(res, 400, 'MALFORMED_JSON', `${api}/login`);
  });

  it('huge body: 413 PAYLOAD_TOO_LARGE', async () => {
    const res = await http().post(`${api}/login`).send({ email: 'a@b.test', password: 'x'.repeat(300_000) });
    expectError(res, 413, 'PAYLOAD_TOO_LARGE', `${api}/login`);
  });

  it('cross-site browser request: 403 CSRF_ORIGIN_REJECTED', async () => {
    const res = await http()
      .post(`${api}/login`)
      .set('Origin', 'https://evil.example')
      .set('Sec-Fetch-Site', 'cross-site')
      .send({ email: 'admin@example.test', password: 'Sample@12345' });
    expectError(res, 403, 'CSRF_ORIGIN_REJECTED', `${api}/login`);
  });

  it('does not put the query string in `path`', async () => {
    const res = await http().get('/api/v1/nope?token=secret-value');
    expect(res.body.path).toBe('/api/v1/nope');
    expect(JSON.stringify(res.body)).not.toContain('secret-value');
  });
});

describe('database outage', () => {
  it('answers 503 SERVICE_UNAVAILABLE and reveals nothing about the database', async () => {
    const down = Object.assign(new Error('connect ECONNREFUSED 127.0.0.1:5433'), {
      name: 'PrismaClientKnownRequestError',
      code: 'ECONNREFUSED',
    });
    const spy = vi.spyOn(app.get(AuthRepository, { strict: false }), 'findUserByEmail').mockRejectedValueOnce(down);
    const res = await http().post(`${api}/login`).send({ email: 'admin@example.test', password: 'Sample@12345' });
    spy.mockRestore();
    expectError(res, 503, 'SERVICE_UNAVAILABLE', `${api}/login`);
    expect(res.body.message).toBe('The service is temporarily unavailable. Please try again shortly.');
    expect(res.body.details).toBeNull(); // the development hint is not sent outside development
    expect(JSON.stringify(res.body)).not.toMatch(/5433|127\.0\.0\.1|ECONNREFUSED|prisma/i);
  });
});

describe('request id', () => {
  it('echoes a safe id sent by the caller', async () => {
    const res = await http().get(`${api}/me`).set('x-request-id', 'client-req-12345');
    expect(res.headers['x-request-id']).toBe('client-req-12345');
    expect(res.body.requestId).toBe('client-req-12345');
  });

  it('replaces an unsafe id and sets one on success too', async () => {
    const bad = await http().get(`${api}/me`).set('x-request-id', 'short');
    expect(bad.body.requestId).toMatch(/^[0-9a-f-]{36}$/);
    const ok = await http().get('/health/live');
    expect(ok.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/);
  });
});
