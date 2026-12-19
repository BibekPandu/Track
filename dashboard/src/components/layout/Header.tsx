"use client";

import { TextInput } from "@astryxdesign/core/TextInput";
import { usePathname, useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { PATHS } from "@/constants/paths";
import { useDashboardSearch } from "@/providers";
import { UserMenu } from "./UserMenu";

const SEARCHABLE_PATHS = new Set<string>([
  PATHS.HOME,
  PATHS.LIVE_MAP,
  PATHS.TRAIL_PATHS,
  PATHS.RECORDINGS,
  PATHS.REVIEW_QUEUE,
  PATHS.CONTRIBUTORS,
]);

export interface HeaderProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export function Header({ isSidebarOpen, onToggleSidebar }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { query, setQuery } = useDashboardSearch();

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!SEARCHABLE_PATHS.has(pathname)) {
      router.push(PATHS.RECORDINGS);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full shrink-0 items-center justify-between gap-4 border-b border-[#CBE4D1]/80 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: sidebar toggle + clean search bar */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={isSidebarOpen}
          title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#CBE4D1] bg-[#F5FBF7] text-[#163832] transition-colors hover:border-[#8EB69B] hover:bg-[#DAF1DE] hover:text-[#051F20]"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <line x1="9" y1="4" x2="9" y2="20" />
          </svg>
        </button>

        <form onSubmit={handleSearchSubmit} className="w-full max-w-[380px]">
          <TextInput
            type="search"
            label="Search path or recording ID"
            isLabelHidden
            placeholder="Search path or recording ID…"
            startIcon="search"
            hasClear
            size="sm"
            width="100%"
            value={query}
            onChange={setQuery}
            controlClassName="min-h-10 rounded-xl border border-[#B5D1BC] bg-[#F5FBF7] px-3.5 transition-[border-color,box-shadow,background-color] hover:border-[#8EB69B] hover:bg-white focus-within:border-[#235347] focus-within:bg-white focus-within:ring-[3px] focus-within:ring-[#235347]/15"
          />
        </form>
      </div>

      {/* Right: admin profile only */}
      <div className="flex shrink-0 items-center">
        <UserMenu />
      </div>
    </header>
  );
}
