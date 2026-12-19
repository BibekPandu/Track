"use client";

import { createContext, type ReactNode, useContext, useState } from "react";

interface SearchContextValue {
  query: string;
  setQuery: (value: string) => void;
  clearQuery: () => void;
}

const SearchContext = createContext<SearchContextValue | undefined>(undefined);

/** Shares the global top-bar search query across dashboard views without URL Suspense constraints. */
export function SearchProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState("");

  return (
    <SearchContext.Provider
      value={{
        query,
        setQuery,
        clearQuery: () => setQuery(""),
      }}
    >
      {children}
    </SearchContext.Provider>
  );
}

export function useDashboardSearch(): SearchContextValue {
  const ctx = useContext(SearchContext);
  if (!ctx) {
    throw new Error("useDashboardSearch must be used inside SearchProvider");
  }
  return ctx;
}
