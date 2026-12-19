"use client";

import { useEffect, useRef } from "react";
import { ENDPOINTS } from "@/constants/endpoints";
import { setGuest, setSignedIn, useAuthStore, type User } from "@/lib/auth-store";
import { canAccessDashboard } from "@/permissions";
import { sendWithToken } from "./client";
import { refreshSession } from "./refresh";

/** Restores the in-memory session from the HttpOnly refresh cookie on initial page load. */
export function useSessionRestore(): void {
  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current || useAuthStore.getState().status !== "loading") return;
    hasRun.current = true;

    const restore = async () => {
      try {
        const { accessToken } = await refreshSession();
        const { data } = await sendWithToken<{ user: User }>(ENDPOINTS.AUTH.ME, accessToken);
        if (canAccessDashboard(data.user)) {
          setSignedIn(accessToken, data.user);
        } else {
          setGuest();
        }
      } catch {
        setGuest();
      }
    };

    void restore();
  }, []);
}
