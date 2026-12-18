import { setGuest, useAuthStore } from "@/lib/auth-store";
import { ApiError } from "./api-error";
import { refreshAndStore } from "./refresh";
import { publicPost, send, sendWithToken } from "./request";
import type { Result } from "./types";

/**
 * Calls the API as the signed-in user, refreshing the access token once if it has expired.
 * If the retried call still returns 401, clears the session so AuthProvider redirects to login.
 */
export async function apiFetch<T>(
  path: string,
  init: { method?: string; body?: unknown } = {},
): Promise<Result<T>> {
  try {
    return await send<T>(path, { ...init, token: useAuthStore.getState().accessToken });
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
  }

  const token = await refreshAndStore();
  try {
    return await send<T>(path, { ...init, token });
  } catch (retryError) {
    if (retryError instanceof ApiError && retryError.status === 401) {
      setGuest();
    }
    throw retryError;
  }
}

export const api = {
  GET: <T>(path: string) => apiFetch<T>(path, { method: "GET" }),
  POST: <T>(path: string, body?: unknown) => apiFetch<T>(path, { method: "POST", body }),
  PATCH: <T>(path: string, body?: unknown) => apiFetch<T>(path, { method: "PATCH", body }),
  PUT: <T>(path: string, body?: unknown) => apiFetch<T>(path, { method: "PUT", body }),
  DELETE: <T>(path: string) => apiFetch<T>(path, { method: "DELETE" }),
};

export { publicPost, sendWithToken };
