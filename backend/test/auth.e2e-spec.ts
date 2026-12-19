import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { PasswordHashService } from '../src/common/password/password-hash.service.js';
import { MessagingService } from '../src/modules/messaging/messaging.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

const EMAIL = 'admin@example.test';
const PASSWORD = 'Sample@12345';
const PHONE = '+9779812345678';
const api = '/api/v1/auth';

let app: INestApplication<App>;
let prisma: PrismaService;
let outbox: MessagingService['outbox'];

// Two responses are the same answer when only the per-request fields differ.
const stable = (body: Record<string, unknown>) => {
  const { requestId: _requestId, timestamp: _timestamp, ...rest } = body;
  return rest;
};
const http = () => request(app.getHttpServer());
const login = (body: object = { email: EMAIL, password: PASSWORD }) => http().post(`${api}/login`).send(body);
const me = (token: string) => http().get(`${api}/me`).set('Authorization', `Bearer ${token}`);
const refresh = (token: string) => http().post(`${api}/refresh`).set('X-Refresh-Token', token);

beforeAll(async () => {
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = module.createNestApplication();
  configureApp(app);
  await app.init();
  prisma = app.get(PrismaService);
  outbox = app.get(MessagingService, { strict: false }).outbox;
});

afterAll(async () => {
  await app?.close();
});

beforeEach(async () => {
  outbox.length = 0;
  await prisma.$executeRaw`TRUNCATE users, roles, sessions, otp_requests CASCADE`;
  await prisma.role.createMany({
    data: [
      { key: 'ADMIN', name: 'Administrator' },
      { key: 'STAFF', name: 'Staff', permissions: ['dashboard:access'] },
      { key: 'CUSTOMER', name: 'Customer' },
    ],
  });
  await prisma.user.create({
    data: {
      email: EMAIL,
      name: 'Test Admin',
      passwordHash: await new PasswordHashService().hashNew(PASSWORD),
      role: { connect: { key: 'ADMIN' } },
    },
  });
});

describe('health', () => {
  it('is public and unprefixed', async () => {
    await http().get('/health/live').expect(200);
  });
});

describe('login', () => {
  it('returns tokens and sets an HttpOnly cookie', async () => {
    const res = await login().expect(200);
    expect(res.body.data.user).toMatchObject({ email: EMAIL, role: 'ADMIN' });
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.refreshToken).toEqual(expect.any(String));
    const cookie = String(res.headers['set-cookie']);
    expect(cookie).toContain('track_rt=');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Path=/api/v1/auth');
  });

  it('treats the email case-insensitively', async () => {
    await login({ email: ' Admin@Example.TEST ', password: PASSWORD }).expect(200);
  });

  it('gives the same answer for a wrong password and an unknown account', async () => {
    const wrong = await login({ email: EMAIL, password: 'Wrong@12345' }).expect(401);
    const unknown = await login({ email: 'nobody@example.test', password: PASSWORD }).expect(401);
    expect(stable(wrong.body)).toEqual(stable(unknown.body));
    expect(wrong.body.code).toBe('INVALID_CREDENTIALS');
  });

  it('locks the account after 5 wrong passwords', async () => {
    for (let i = 0; i < 5; i++) await login({ email: EMAIL, password: 'Wrong@12345' }).expect(401);
    await login().expect(401);
    await prisma.user.update({ where: { email: EMAIL }, data: { lockUntil: new Date(Date.now() - 1000) } });
    await login().expect(200);
  });

  it('rejects an inactive account', async () => {
    await prisma.user.update({ where: { email: EMAIL }, data: { isActive: false } });
    await login().expect(401);
  });

  it('does not let a customer sign in by email', async () => {
    const role = await prisma.role.findUniqueOrThrow({ where: { key: 'CUSTOMER' } });
    await prisma.user.update({ where: { email: EMAIL }, data: { roleId: role.id } });
    await login().expect(401);
  });

  it.each([
    ['no identifier', { password: PASSWORD }],
    ['both identifiers', { email: EMAIL, phone: PHONE, password: PASSWORD }],
    ['no password', { email: EMAIL }],
    ['an unknown field', { email: EMAIL, password: PASSWORD, role: 'ADMIN' }],
  ])('rejects %s', async (_name, body) => {
    const res = await login(body).expect(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});

describe('protected routes', () => {
  it.each([`${api}/me`, '/api/v1/admin/overview'])('%s needs a token', async (path) => {
    const res = await http().get(path).expect(401);
    expect(res.body.code).toBe('TOKEN_INVALID');
  });

  it('rejects a forged token', async () => {
    await me('not-a-jwt').expect(401);
  });

  it('lets an admin read the dashboard overview', async () => {
    const { body } = await login();
    const res = await http()
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${body.data.accessToken}`)
      .expect(200);
    expect(res.body.data).toEqual({ staff: 1, customers: 0, activeSessions: 1 });
  });

  it('denies the overview to a user without dashboard:access', async () => {
    const { body } = await login();
    const role = await prisma.role.findUniqueOrThrow({ where: { key: 'CUSTOMER' } });
    await prisma.user.update({ where: { email: EMAIL }, data: { roleId: role.id } });
    const res = await http()
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${body.data.accessToken}`)
      .expect(403);
    expect(res.body.code).toBe('PERMISSION_FORBIDDEN');
  });
});

describe('refresh and logout', () => {
  it('rotates the refresh token (mobile header)', async () => {
    const { body } = await login();
    const res = await refresh(body.data.refreshToken).expect(200);
    expect(res.body.data.refreshToken).not.toBe(body.data.refreshToken);
    await me(res.body.data.accessToken).expect(200);
  });

  it('accepts the cookie (web)', async () => {
    const res = await login();
    await http().post(`${api}/refresh`).set('Cookie', res.headers['set-cookie']).expect(200);
  });

  it('tolerates an immediate replay without rotating again', async () => {
    const { body } = await login();
    await refresh(body.data.refreshToken).expect(200);
    const replay = await refresh(body.data.refreshToken).expect(200);
    expect(replay.body.data.refreshToken).toBeUndefined();
  });

  it('revokes every session when an old token is replayed later', async () => {
    const first = await login();
    const other = await login();
    const rotated = await refresh(first.body.data.refreshToken).expect(200);
    await prisma.session.updateMany({
      where: { rotatedAt: { not: null } },
      data: { rotatedAt: new Date(Date.now() - 60_000) },
    });
    await refresh(first.body.data.refreshToken).expect(401);
    await refresh(rotated.body.data.refreshToken).expect(401);
    await me(other.body.data.accessToken).expect(401);
  });

  it('logout revokes only that session', async () => {
    const one = await login();
    const two = await login();
    await http().post(`${api}/logout`).set('X-Refresh-Token', one.body.data.refreshToken).expect(200);
    await me(one.body.data.accessToken).expect(401);
    await me(two.body.data.accessToken).expect(200);
  });

  it('logout-all revokes every session', async () => {
    const one = await login();
    const two = await login();
    await http().post(`${api}/logout-all`).set('Authorization', `Bearer ${one.body.data.accessToken}`).expect(200);
    await me(two.body.data.accessToken).expect(401);
  });
});

describe('CSRF', () => {
  it('blocks a cross-origin browser POST', async () => {
    const res = await login().set('Origin', 'https://evil.example').set('Sec-Fetch-Site', 'cross-site').expect(403);
    expect(res.body.code).toBe('CSRF_ORIGIN_REJECTED');
  });

  it('allows the trusted dashboard origin', async () => {
    await login().set('Origin', 'http://localhost:3001').set('Sec-Fetch-Site', 'same-site').expect(200);
  });
});

describe('password change', () => {
  const change = (token: string, body: object) =>
    http().post(`${api}/password/change`).set('Authorization', `Bearer ${token}`).send(body);

  it('changes the password and ends existing sessions', async () => {
    const { body } = await login();
    await change(body.data.accessToken, { currentPassword: PASSWORD, newPassword: 'Another@123' }).expect(200);
    await me(body.data.accessToken).expect(401);
    await login().expect(401);
    await login({ email: EMAIL, password: 'Another@123' }).expect(200);
  });

  it.each([
    ['a wrong current password', { currentPassword: 'Wrong@12345', newPassword: 'Another@123' }, 'CURRENT_PASSWORD_INVALID'],
    ['the same password', { currentPassword: PASSWORD, newPassword: PASSWORD }, 'PASSWORD_MUST_DIFFER'],
    ['a weak password', { currentPassword: PASSWORD, newPassword: 'short' }, 'PASSWORD_TOO_WEAK'],
  ])('rejects %s', async (_name, dto, code) => {
    const { body } = await login();
    const res = await change(body.data.accessToken, dto).expect(400);
    expect(res.body.code).toBe(code);
  });
});

describe('forgot password', () => {
  const requestCode = (body: object) => http().post(`${api}/forgot-password/request-otp`).send(body);
  const verifyCode = (code: string) => http().post(`${api}/forgot-password/verify-otp`).send({ email: EMAIL, code });
  const reset = (resetToken: string) =>
    http().post(`${api}/forgot-password/reset`).send({ resetToken, password: 'Recovered@123' });

  it('resets by emailed code, once', async () => {
    const { body: session } = await login();
    await requestCode({ email: EMAIL }).expect(200);
    expect(outbox).toHaveLength(1);
    const verified = await verifyCode(outbox[0]!.code).expect(200);
    await reset(verified.body.data.resetToken).expect(200);
    await me(session.data.accessToken).expect(401);
    await login({ email: EMAIL, password: 'Recovered@123' }).expect(200);
    const again = await reset(verified.body.data.resetToken).expect(400);
    expect(again.body.code).toBe('OTP_ALREADY_USED');
  });

  it('answers the same for an unknown email and sends nothing', async () => {
    const known = await requestCode({ email: EMAIL }).expect(200);
    outbox.length = 0;
    const unknown = await requestCode({ email: 'nobody@example.test' }).expect(200);
    expect(stable(unknown.body)).toEqual(stable(known.body));
    expect(outbox).toHaveLength(0);
  });

  it('stops accepting guesses after 5 wrong codes', async () => {
    await requestCode({ email: EMAIL }).expect(200);
    const right = outbox[0]!.code;
    const wrong = right === '000000' ? '111111' : '000000';
    for (let i = 0; i < 5; i++) await verifyCode(wrong).expect(400);
    const res = await verifyCode(right).expect(429);
    expect(res.body.code).toBe('OTP_TOO_MANY_ATTEMPTS');
  });

  it('enforces the resend cooldown', async () => {
    await requestCode({ email: EMAIL }).expect(200);
    const res = await requestCode({ email: EMAIL }).expect(429);
    expect(res.body.code).toBe('OTP_COOLDOWN');
  });
});

describe('customer signup', () => {
  const requestCode = () => http().post(`${api}/signup/request-otp`).send({ phone: '9812345678' });
  const verify = async () => {
    await requestCode().expect(202);
    expect(outbox[0]!.to).toBe(PHONE);
    return http().post(`${api}/signup/verify-otp`).send({ phone: PHONE, code: outbox[0]!.code }).expect(200);
  };
  const complete = (signupToken: string) =>
    http().post(`${api}/signup`).send({ signupToken, name: 'Test Customer', password: 'Customer@123' });

  it('creates a customer who can sign in by phone', async () => {
    const verified = await verify();
    const res = await complete(verified.body.data.signupToken).expect(201);
    expect(res.body.data.user).toMatchObject({ phone: PHONE, email: null, role: 'CUSTOMER' });
    await login({ phone: '9812345678', password: 'Customer@123' }).expect(200);
  });

  it('cannot reuse the signup token', async () => {
    const verified = await verify();
    await complete(verified.body.data.signupToken).expect(201);
    const res = await complete(verified.body.data.signupToken).expect(400);
    expect(res.body.code).toBe('OTP_ALREADY_USED');
  });

  it('refuses a number that is already registered', async () => {
    const verified = await verify();
    await complete(verified.body.data.signupToken).expect(201);
    const res = await requestCode().expect(409);
    expect(res.body.code).toBe('PHONE_ALREADY_REGISTERED');
  });

  it('does not accept a signup token as a reset token', async () => {
    const verified = await verify();
    const res = await http()
      .post(`${api}/forgot-password/reset`)
      .send({ resetToken: verified.body.data.signupToken, password: 'Recovered@123' })
      .expect(401);
    expect(res.body.code).toBe('TOKEN_INVALID');
  });
});
