import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  changePassword,
  completeSignup,
  logoutAll,
  requestPasswordResetOtp,
  requestSignupOtp,
  resetPassword,
  verifyPasswordResetOtp,
  verifySignupOtp,
} from './auth.service';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function success(data: unknown, status = 200): Response {
  return new Response(JSON.stringify({ success: true, data }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('customer auth API calls', () => {
  it('requests and verifies signup OTP, then creates the account with the verified token', async () => {
    vi.stubEnv('EXPO_PUBLIC_API_BASE_URL', 'http://localhost:3000/api/v1');
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(success({}, 202))
      .mockResolvedValueOnce(success({ signupToken: 'signup-token', expiresIn: 1200 }))
      .mockResolvedValueOnce(success({ accessToken: 'access-token', refreshToken: 'refresh-token' }, 201));
    vi.stubGlobal('fetch', fetchMock);

    await requestSignupOtp('+9779841234567');
    const token = await verifySignupOtp('+9779841234567', '123456');
    const session = await completeSignup(token.signupToken, 'A Customer', 'Customer123');

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'http://localhost:3000/api/v1/auth/signup/request-otp',
      'http://localhost:3000/api/v1/auth/signup/verify-otp',
      'http://localhost:3000/api/v1/auth/signup',
    ]);
    expect(JSON.parse(fetchMock.mock.calls[1]![1]!.body as string)).toEqual({
      phone: '+9779841234567',
      code: '123456',
    });
    expect(JSON.parse(fetchMock.mock.calls[2]![1]!.body as string)).toEqual({
      signupToken: 'signup-token',
      name: 'A Customer',
      password: 'Customer123',
      deviceName: 'Track mobile',
    });
    expect(session.accessToken).toBe('access-token');
  });

  it('requests, verifies, and completes customer password recovery', async () => {
    vi.stubEnv('EXPO_PUBLIC_API_BASE_URL', 'http://localhost:3000/api/v1');
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(success({}))
      .mockResolvedValueOnce(success({ resetToken: 'reset-token', expiresIn: 600 }))
      .mockResolvedValueOnce(success({}));
    vi.stubGlobal('fetch', fetchMock);

    await requestPasswordResetOtp('+9779841234567');
    const token = await verifyPasswordResetOtp('+9779841234567', '654321');
    await resetPassword(token.resetToken, 'Newpass123');

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      'http://localhost:3000/api/v1/auth/forgot-password/request-otp',
      'http://localhost:3000/api/v1/auth/forgot-password/verify-otp',
      'http://localhost:3000/api/v1/auth/forgot-password/reset',
    ]);
    expect(JSON.parse(fetchMock.mock.calls[2]![1]!.body as string)).toEqual({
      resetToken: 'reset-token',
      password: 'Newpass123',
    });
  });

  it('uses the current access token for protected password and all-device logout calls', async () => {
    vi.stubEnv('EXPO_PUBLIC_API_BASE_URL', 'http://localhost:3000/api/v1');
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(success({})));
    vi.stubGlobal('fetch', fetchMock);

    await changePassword('access-token', 'Current123', 'Newpass123');
    await logoutAll('access-token');

    expect(fetchMock.mock.calls[0]![0]).toBe(
      'http://localhost:3000/api/v1/auth/password/change',
    );
    expect(fetchMock.mock.calls[0]![1]).toMatchObject({
      method: 'POST',
      headers: expect.objectContaining({ Authorization: 'Bearer access-token' }),
      body: JSON.stringify({ currentPassword: 'Current123', newPassword: 'Newpass123' }),
    });
    expect(fetchMock.mock.calls[1]![0]).toBe('http://localhost:3000/api/v1/auth/logout-all');
    expect(fetchMock.mock.calls[1]![1]).toMatchObject({
      method: 'POST',
      headers: expect.objectContaining({ Authorization: 'Bearer access-token' }),
    });
  });
});
