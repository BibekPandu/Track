import type { User } from "@/lib/auth-store";
import { hasPermission, PERMISSIONS, type Permission } from "@/permissions";
import { PATHS } from "./paths";

export interface NavItem {
  href: string;
  label: string;
  /** Shown only to users who hold it. Omit for links everyone signed in may use. */
  permission?: Permission;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { href: PATHS.HOME, label: "Overview", permission: PERMISSIONS.DASHBOARD_ACCESS },
  { href: PATHS.ACCOUNT, label: "Account" },
];

export function visibleNavItems(user: User | null): readonly NavItem[] {
  return NAV_ITEMS.filter((item) => !item.permission || hasPermission(user, item.permission));
}

/** `/` matches only itself; any other link also matches its nested routes (`/users/123`). */
export function isNavActive(href: string, pathname: string): boolean {
  if (href === PATHS.HOME) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
