/** Pagination metadata returned by list endpoints (docs/API_CONVENTIONS.md). */
export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/** Normalized paginated response for list queries and PaginationBar. */
export interface Paged<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
