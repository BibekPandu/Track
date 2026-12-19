export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/** Return this from a list route: the envelope puts `items` in `data` and the counts in `meta`. */
export class PaginatedResult<T> {
  readonly meta: PaginationMeta;

  constructor(
    readonly items: T[],
    input: { page: number; pageSize: number; total: number },
  ) {
    this.meta = { ...input, totalPages: Math.max(1, Math.ceil(input.total / input.pageSize)) };
  }
}
