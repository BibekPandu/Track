import { ENDPOINTS } from "@/constants/endpoints";
import { setAccessToken, setGuest, useAuthStore } from "@/lib/auth-store";
import { ApiError } from "./api-error";
import { publicPost } from "./request";

export interface RefreshResponse {
  accessToken: string;
  expiresIn?: number;
}

let refreshing: Promise<RefreshResponse> | null = null;

/** Gets a new access token from the refresh cookie. Concurrent callers share one request. */
export function refreshSession(): Promise<RefreshResponse> {
  refreshing ??= publicPost<RefreshResponse>(ENDPOINTS.AUTH.REFRESH)
    .then((result) => result.data)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** Refreshes the token for an already signed-in session, clearing auth if the refresh fails with 401. */
export async function refreshAndStore(): Promise<string> {
  let accessToken: string;
  try {
    ({ accessToken } = await refreshSession());
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.code === "TOKEN_INVALID")) {
      setGuest();
    }
    throw error;
  }

  if (useAuthStore.getState().status !== "signed-in") {
    setGuest();
    throw new ApiError(401, "TOKEN_INVALID", "Your session has expired. Please sign in again.");
  }

  setAccessToken(accessToken);
  return accessToken;
}
