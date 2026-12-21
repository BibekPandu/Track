import { apiRequest } from '@/lib/api/client';
import type { AuthUser, LoginResponse, RefreshResponse } from '../types/auth.types';

export function login(phone: string, password: string): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { phone, password, deviceName: 'Track mobile' },
  });
}

export function refreshSession(refreshToken: string): Promise<RefreshResponse> {
  return apiRequest<RefreshResponse>('/auth/refresh', {
    method: 'POST',
    refreshToken,
  });
}

export function getCurrentUser(accessToken: string): Promise<{ user: AuthUser }> {
  return apiRequest<{ user: AuthUser }>('/auth/me', { accessToken });
}

export function logout(refreshToken: string): Promise<Record<string, never>> {
  return apiRequest<Record<string, never>>('/auth/logout', {
    method: 'POST',
    refreshToken,
  });
}
