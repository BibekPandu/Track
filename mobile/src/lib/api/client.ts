import { ApiError, type ApiFieldError } from './api-error';
import { showToast } from '@/lib/notifications/toast';

interface ApiRequestOptions {
  method?: 'GET' | 'POST';
  body?: unknown;
  accessToken?: string;
  refreshToken?: string;
  showSuccessMessage?: boolean;
  onSuccessMessage?: (message: string) => void;
}

interface SuccessEnvelope<T> {
  success: true;
  data: T;
  message?: string;
}

interface ErrorEnvelope {
  success: false;
  code: string;
  message: string;
  details?: { fields?: ApiFieldError[] } | null;
  requestId?: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSuccessEnvelope<T>(value: unknown): value is SuccessEnvelope<T> {
  return (
    isRecord(value) &&
    value.success === true &&
    'data' in value &&
    (!('message' in value) || typeof value.message === 'string')
  );
}

function isErrorEnvelope(value: unknown): value is ErrorEnvelope {
  return (
    isRecord(value) &&
    value.success === false &&
    typeof value.code === 'string' &&
    typeof value.message === 'string'
  );
}

function getFieldErrors(value: unknown): ApiFieldError[] {
  if (!isRecord(value) || !Array.isArray(value.fields)) return [];
  return value.fields.filter(
    (field): field is ApiFieldError =>
      isRecord(field) && typeof field.field === 'string' && typeof field.message === 'string',
  );
}

function getApiBaseUrl(): string {
  const configuredUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  if (!configuredUrl) {
    throw new ApiError(
      0,
      'API_CONFIGURATION_ERROR',
      'The API address is not configured. Set EXPO_PUBLIC_API_BASE_URL in mobile/.env.local.',
    );
  }

  let url: URL;
  try {
    url = new URL(configuredUrl);
  } catch {
    throw new ApiError(
      0,
      'API_CONFIGURATION_ERROR',
      'The configured API address is invalid. Check EXPO_PUBLIC_API_BASE_URL.',
    );
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new ApiError(
      0,
      'API_CONFIGURATION_ERROR',
      'The API address must use HTTP or HTTPS.',
    );
  }

  return configuredUrl.replace(/\/+$/, '');
}

function logFailure(method: string, path: string, error: ApiError): void {
  if (process.env.NODE_ENV !== 'development') return;
  const requestId = error.requestId ? ` ${error.requestId}` : '';
  console.warn(`[api] ${method} ${path} -> ${error.status} ${error.code}${requestId}`);
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const method = options.method ?? 'GET';
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.accessToken) headers.Authorization = `Bearer ${options.accessToken}`;
  if (options.refreshToken) headers['X-Refresh-Token'] = options.refreshToken;

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, {
      method,
      headers,
      ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    });
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;

    const apiError = new ApiError(
      0,
      'NETWORK_ERROR',
      'Could not reach Track. Check your connection and try again.',
    );
    logFailure(method, path, apiError);
    throw apiError;
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (response.ok && isSuccessEnvelope<T>(payload)) {
    if (options.showSuccessMessage && payload.message) showToast(payload.message, 'success');
    if (payload.message) options.onSuccessMessage?.(payload.message);
    return payload.data;
  }

  const apiError = isErrorEnvelope(payload)
    ? new ApiError(
        response.status,
        payload.code,
        payload.message,
        getFieldErrors(payload.details),
        typeof payload.requestId === 'string'
          ? payload.requestId
          : response.headers.get('x-request-id'),
      )
    : new ApiError(
        response.status,
        'SERVER_UNAVAILABLE',
        'The server returned an unexpected response. Please try again.',
        [],
        response.headers.get('x-request-id'),
      );

  logFailure(method, path, apiError);
  throw apiError;
}
