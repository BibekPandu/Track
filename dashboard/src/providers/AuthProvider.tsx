"use client";

import { Center } from "@astryxdesign/core/Center";
import { Spinner } from "@astryxdesign/core/Spinner";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { isPublicPath, PATHS } from "@/constants/paths";
import { useSessionRestore } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";

export function AuthLoadingScreen() {
  return (
    <Center axis="both" minHeight="100dvh">
      <Spinner size="lg" aria-label="Loading" />
    </Center>
  );
}

/**
 * App-wide session restorer and route guard.
 * Restores the session from the refresh cookie on page load, holds a spinner
 * while restoring or redirecting, and keeps guests on public paths.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  useSessionRestore();

  const status = useAuthStore((state) => state.status);
  const pathname = usePathname();
  const router = useRouter();
  const isPublic = isPublicPath(pathname);

  useEffect(() => {
    if (status === "loading") return;
    if (status === "guest" && !isPublic) {
      router.replace(PATHS.LOGIN);
    } else if (status === "signed-in" && isPublic) {
      router.replace(PATHS.HOME);
    }
  }, [status, isPublic, router]);

  const isPendingRedirect =
    status === "loading" ||
    (status === "guest" && !isPublic) ||
    (status === "signed-in" && isPublic);

  if (isPendingRedirect) return <AuthLoadingScreen />;

  return children;
}
