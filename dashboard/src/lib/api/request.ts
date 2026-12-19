import { ApiError } from "./api-error";
import type { ErrorBody, Result, SuccessBody } from "./types";

export interface RequestInitOptions {
  method?: string;
  body?: unknown;
  token?: string | null;
}

function logFailure(method: string, path: string, error: ApiError): void {
  if (process.env.NODE_ENV !== "development") return;
  const id = error.requestId ? ` ${error.requestId}` : "";
  console.warn(`[api] ${method} ${path} -> ${error.status} ${error.code}${id}`);
}

export async function send<T>(path: string, init: RequestInitOptions = {}): Promise<Result<T>> {
  const method = init.method ?? "GET";
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: {
        ...(init.body !== undefined && { "Content-Type": "application/json" }),
        ...(init.token && { Authorization: `Bearer ${init.token}` }),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    const error = new ApiError(
      0,
      "NETWORK_ERROR",
      "Cannot reach the server. Check your connection and try again.",
    );
    logFailure(method, path, error);
    throw error;
  }

  const json = (await res.json().catch(() => null)) as SuccessBody<T> | ErrorBody | null;
  if (res.ok && json?.success === true) {
    return {
      data: json.data,
      message: json.message,
      ...(json.meta ? { meta: json.meta } : {}),
    };
  }

  const error =
    json?.success === false && typeof json.code === "string"
      ? new ApiError(
          res.status,
          json.code,
          json.message,
          json.details ?? null,
          json.requestId ?? res.headers.get("x-request-id"),
        )
      : new ApiError(
          res.status,
          "SERVER_UNAVAILABLE",
          "The server is not responding. Please try again shortly.",
          null,
          res.headers.get("x-request-id"),
        );

  logFailure(method, path, error);
  throw error;
}

/**
 * POST without an access token and without 401 refresh-and-retry.
 * Used for pre-auth routes (login, logout, forgot-password) where a 401 means invalid input.
 */
export function publicPost<T>(path: string, body?: unknown): Promise<Result<T>> {
  return send<T>(path, { method: "POST", body });
}

/** Sends an authenticated request using an explicit bearer token (e.g. during session restore). */
export function sendWithToken<T>(path: string, token: string): Promise<Result<T>> {
  return send<T>(path, { method: "GET", token });
}
