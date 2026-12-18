import type { PaginationMeta } from "@/types/paged";

export interface ErrorDetails {
  fields?: { field: string; message: string }[];
  hint?: string;
}

export interface Result<T> {
  data: T;
  /** The server's own sentence for this action, ready to show in a toast. */
  message: string;
  meta?: PaginationMeta;
}

export interface SuccessBody<T> {
  success: true;
  statusCode: number;
  statusName: string;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ErrorBody {
  success: false;
  statusCode: number;
  statusName: string;
  code: string;
  message: string;
  details: ErrorDetails | null;
  requestId: string;
  timestamp?: string;
  path?: string;
}
