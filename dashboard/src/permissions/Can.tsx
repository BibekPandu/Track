"use client";

import type { ReactNode } from "react";
import type { Permission } from "./permissions";
import { usePermission } from "./usePermission";

/** Shows its children only when the signed-in user holds the given permission. */
export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return usePermission(permission) ? children : fallback;
}
