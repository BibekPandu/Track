"use client";

import { Theme } from "@astryxdesign/core/theme";
import { type ReactNode, Suspense } from "react";
import { defaultThemeSlug, themes } from "@/astryx-themes";
import { AuthLoadingScreen, AuthProvider } from "./AuthProvider";
import { QueryProvider } from "./QueryProvider";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <Theme theme={themes[defaultThemeSlug]}>
      <QueryProvider>
        <Suspense fallback={<AuthLoadingScreen />}>
          <AuthProvider>{children}</AuthProvider>
        </Suspense>
      </QueryProvider>
    </Theme>
  );
}
