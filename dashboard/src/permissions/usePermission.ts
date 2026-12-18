"use client";

import { useAuthStore } from "@/lib/auth-store";
import { hasPermission, type Permission } from "./permissions";

export const usePermission = (permission: Permission): boolean =>
  useAuthStore((state) => hasPermission(state.user, permission));
