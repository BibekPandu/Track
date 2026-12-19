"use client";

import { TextInput } from "@astryxdesign/core/TextInput";
import type { ReactNode } from "react";

export interface FilterToolbarProps {
  search?: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    label: string;
    width?: number;
  };
  filters?: ReactNode;
  actions?: ReactNode;
  /** Compact inline layout without a heavy full-width white card slab (ideal for 1–2 controls). */
  compact?: boolean;
}

/**
 * Slim, disciplined horizontal filter bar styled after the doodle-dough spacing system.
 * Uses only the vertical height its controls need — never a bloated empty white banner.
 */
export function FilterToolbar({
  search,
  filters,
  actions,
  compact = false,
}: FilterToolbarProps) {
  return (
    <div
      className={
        compact
          ? "flex w-full min-w-0 flex-wrap items-center justify-between gap-3"
          : "flex w-full min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#CBE4D1]/80 bg-white px-4 py-2.5 shadow-[0_1px_4px_rgba(5,31,32,0.03),0_6px_16px_-8px_rgba(5,31,32,0.06)]"
      }
    >
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        {search ? (
          <div className="w-full sm:w-auto">
            <TextInput
              type="search"
              label={search.label}
              isLabelHidden
              placeholder={search.placeholder}
              startIcon="search"
              hasClear
              size="sm"
              width={search.width ?? 240}
              value={search.value}
              onChange={search.onChange}
              controlClassName="min-h-9 rounded-xl border border-[#B5D1BC] bg-[#F5FBF7] px-3 transition-[border-color,box-shadow,background-color] hover:border-[#8EB69B] hover:bg-white focus-within:border-[#235347] focus-within:bg-white focus-within:ring-[3px] focus-within:ring-[#235347]/15"
            />
          </div>
        ) : null}
        {filters}
      </div>

      {actions ? (
        <div
          className={
            compact
              ? "flex min-w-0 flex-wrap items-center gap-3"
              : "flex min-w-0 flex-wrap items-center gap-4 lg:border-l lg:border-[#CBE4D1] lg:pl-4"
          }
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}
