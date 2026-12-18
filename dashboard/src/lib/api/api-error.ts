import type { ErrorDetails } from "./types";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details: ErrorDetails | null = null,
    readonly requestId: string | null = null,
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** First message per input, for showing under the matching field. */
  get fieldErrors(): Record<string, string> {
    const result: Record<string, string> = {};
    for (const { field, message } of this.details?.fields ?? []) result[field] ??= message;
    return result;
  }

  /** The server or the connection is at fault, so the person cannot fix it by editing the form. */
  get isServerProblem(): boolean {
    return this.status === 0 || this.status >= 500;
  }
}

export function hasCode(error: unknown, ...codes: string[]): boolean {
  return error instanceof ApiError && codes.includes(error.code);
}
