"use client";

import type { ReactNode } from "react";
import { ForbiddenState } from "@/components/shared/StateBlocks";
import type { Permission } from "./permissions";
import { usePermission } from "./usePermission";

/** Wraps a screen: without the permission the user sees "No access" instead of a failing request. */
export function RequirePermission({
  permission,
  children,
}: {
  permission: Permission;
  children: ReactNode;
}) {
  return usePermission(permission) ? children : <ForbiddenState />;
}
