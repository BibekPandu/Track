import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from './api-error';
import { apiRequest } from './client';
import { login } from '../../features/auth/services/auth.service';
import { subscribeToToasts } from '@/lib/notifications/toast';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('apiRequest', () => {
  it('posts the customer login payload to the backend', async () => {
    vi.stubEnv('EXPO_PUBLIC_API_BASE_URL', 'http://localhost:3000/api/v1');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            accessToken: 'access-token',
            refreshToken: 'refresh-token',
            expiresIn: 900,
            user: {
              id: 'user-id',
              email: null,
              phone: '+9779841234567',
              name: 'Customer',
              role: 'CUSTOMER',
              permissions: [],
            },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    await login('+9779841234567', '  customer password  ');

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/v1/auth/login',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          phone: '+9779841234567',
          password: '  customer password  ',
          deviceName: 'Track mobile',
        }),
      }),
    );
  });

  it('unwraps the Track success envelope and sends the mobile refresh header', async () => {
    vi.stubEnv('EXPO_PUBLIC_API_BASE_URL', 'http://localhost:3000/api/v1');
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          statusCode: 200,
          statusName: 'OK',
          message: 'Session refreshed.',
          data: { accessToken: 'access-token' },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await apiRequest<{ accessToken: string }>('/auth/refresh', {
      method: 'POST',
      refreshToken: 'refresh-token',
    });

    expect(result).toEqual({ accessToken: 'access-token' });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3000/api/v1/auth/refresh',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'X-Refresh-Token': 'refresh-token' }),
      }),
    );
  });

  it('shows the backend success message only when a screen requests it', async () => {
    vi.stubEnv('EXPO_PUBLIC_API_BASE_URL', 'http://localhost:3000/api/v1');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: true,
            message: 'A verification code has been sent.',
            data: {},
          }),
          { status: 202, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );
    const notifications: string[] = [];
    const unsubscribe = subscribeToToasts(({ message }) => notifications.push(message));

    await apiRequest('/auth/signup/request-otp', {
      method: 'POST',
      showSuccessMessage: true,
    });

    unsubscribe();
    expect(notifications).toEqual(['A verification code has been sent.']);
  });

  it('preserves the server error code and message', async () => {
    vi.stubEnv('EXPO_PUBLIC_API_BASE_URL', 'http://localhost:3000/api/v1');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            success: false,
            statusCode: 401,
            statusName: 'Unauthorized',
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid phone number or password.',
            details: null,
            requestId: 'request-12345678',
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    await expect(apiRequest('/auth/login', { method: 'POST', body: {} })).rejects.toMatchObject({
      status: 401,
      code: 'INVALID_CREDENTIALS',
      message: 'Invalid phone number or password.',
      requestId: 'request-12345678',
    } satisfies Partial<ApiError>);
  });

  it('reports a missing API base URL as a configuration error', async () => {
    vi.stubEnv('EXPO_PUBLIC_API_BASE_URL', '');

    await expect(apiRequest('/auth/login')).rejects.toBeInstanceOf(ApiError);
  });
});
