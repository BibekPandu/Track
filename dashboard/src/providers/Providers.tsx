"use client";

import { Theme } from "@astryxdesign/core/theme";
import { type ReactNode, Suspense } from "react";
import { defaultThemeSlug, themes } from "@/astryx-themes";
import { AuthLoadingScreen, AuthProvider } from "./AuthProvider";
import { QueryProvider } from "./QueryProvider";
import { SearchProvider } from "./SearchProvider";
import { ThemeModeProvider, useThemeMode } from "./ThemeModeProvider";

function ThemedProviders({ children }: { children: ReactNode }) {
  const { mode } = useThemeMode();

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <QueryProvider>
        <SearchProvider>
          <Suspense fallback={<AuthLoadingScreen />}>
            <AuthProvider>{children}</AuthProvider>
          </Suspense>
        </SearchProvider>
      </QueryProvider>
    </Theme>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeModeProvider>
      <ThemedProviders>{children}</ThemedProviders>
    </ThemeModeProvider>
  );
}
