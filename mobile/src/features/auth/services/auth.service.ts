import { apiRequest } from '@/lib/api/client';
import type {
  AuthUser,
  LoginResponse,
  RefreshResponse,
  ResetTokenResponse,
  SignupTokenResponse,
} from '../types/auth.types';

export function login(
  phone: string,
  password: string,
  onSuccessMessage?: (message: string) => void,
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { phone, password, deviceName: 'Track mobile' },
    ...(onSuccessMessage ? { onSuccessMessage } : {}),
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

export function logout(
  refreshToken: string,
  onSuccessMessage?: (message: string) => void,
): Promise<Record<string, never>> {
  return apiRequest<Record<string, never>>('/auth/logout', {
    method: 'POST',
    refreshToken,
    ...(onSuccessMessage ? { onSuccessMessage } : { showSuccessMessage: true }),
  });
}

export function requestSignupOtp(phone: string): Promise<void> {
  return apiRequest<void>('/auth/signup/request-otp', {
    method: 'POST',
    body: { phone },
    showSuccessMessage: true,
  });
}

export function verifySignupOtp(phone: string, code: string): Promise<SignupTokenResponse> {
  return apiRequest<SignupTokenResponse>('/auth/signup/verify-otp', {
    method: 'POST',
    body: { phone, code },
    showSuccessMessage: true,
  });
}

export function completeSignup(
  signupToken: string,
  name: string,
  password: string,
  onSuccessMessage?: (message: string) => void,
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/auth/signup', {
    method: 'POST',
    body: { signupToken, name, password, deviceName: 'Track mobile' },
    ...(onSuccessMessage ? { onSuccessMessage } : {}),
  });
}

export function requestPasswordResetOtp(phone: string): Promise<void> {
  return apiRequest<void>('/auth/forgot-password/request-otp', {
    method: 'POST',
    body: { phone },
    showSuccessMessage: true,
  });
}

export function verifyPasswordResetOtp(phone: string, code: string): Promise<ResetTokenResponse> {
  return apiRequest<ResetTokenResponse>('/auth/forgot-password/verify-otp', {
    method: 'POST',
    body: { phone, code },
    showSuccessMessage: true,
  });
}

export function resetPassword(resetToken: string, password: string): Promise<void> {
  return apiRequest<void>('/auth/forgot-password/reset', {
    method: 'POST',
    body: { resetToken, password },
    showSuccessMessage: true,
  });
}

export function changePassword(
  accessToken: string,
  currentPassword: string,
  newPassword: string,
  onSuccessMessage?: (message: string) => void,
): Promise<void> {
  return apiRequest<void>('/auth/password/change', {
    method: 'POST',
    accessToken,
    body: { currentPassword, newPassword },
    ...(onSuccessMessage ? { onSuccessMessage } : { showSuccessMessage: true }),
  });
}

export function logoutAll(
  accessToken: string,
  onSuccessMessage?: (message: string) => void,
): Promise<void> {
  return apiRequest<void>('/auth/logout-all', {
    method: 'POST',
    accessToken,
    ...(onSuccessMessage ? { onSuccessMessage } : { showSuccessMessage: true }),
  });
}
