"use client";

import { Pagination } from "@astryxdesign/core/Pagination";
import type { Paged } from "@/types/paged";

interface PaginationBarProps {
  data: Pick<Paged<unknown>, "page" | "pageSize" | "total" | "totalPages">;
  onPageChange: (page: number) => void;
}

/** Maps the backend's pagination metadata onto Astryx's Pagination component. */
export function PaginationBar({ data, onPageChange }: PaginationBarProps) {
  return (
    <Pagination
      page={data.page}
      pageSize={data.pageSize}
      totalItems={data.total}
      totalPages={data.totalPages}
      onChange={onPageChange}
    />
  );
}
