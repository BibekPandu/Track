import type { User } from "@/lib/auth-store";
import { hasPermission, PERMISSIONS, type Permission } from "@/permissions";
import type { TrackIconName } from "@/themes/track/icons";
import { PATHS } from "./paths";

export type NavSection = "workspace" | "account";

export interface NavItem {
  href: string;
  label: string;
  icon: TrackIconName;
  section: NavSection;
  badge?: string;
  /** Shown only to users who hold it. Omit for links everyone signed in may use. */
  permission?: Permission;
}

export const NAV_ITEMS: readonly NavItem[] = [
  {
    href: PATHS.HOME,
    label: "Overview",
    icon: "track:overview",
    section: "workspace",
    permission: PERMISSIONS.DASHBOARD_ACCESS,
  },
  {
    href: PATHS.LIVE_MAP,
    label: "Live map",
    icon: "track:live-map",
    section: "workspace",
    permission: PERMISSIONS.DASHBOARD_ACCESS,
  },
  {
    href: PATHS.TRAIL_PATHS,
    label: "Paths",
    icon: "track:paths",
    section: "workspace",
    permission: PERMISSIONS.DASHBOARD_ACCESS,
  },
  {
    href: PATHS.RECORDINGS,
    label: "Recordings",
    icon: "track:recordings",
    section: "workspace",
    permission: PERMISSIONS.DASHBOARD_ACCESS,
  },
  {
    href: PATHS.REVIEW_QUEUE,
    label: "Review queue",
    icon: "track:review-queue",
    section: "workspace",
    badge: "47",
    permission: PERMISSIONS.DASHBOARD_ACCESS,
  },
  {
    href: PATHS.CONTRIBUTORS,
    label: "Contributors",
    icon: "track:contributors",
    section: "workspace",
    permission: PERMISSIONS.DASHBOARD_ACCESS,
  },
  {
    href: PATHS.REGIONS,
    label: "Regions",
    icon: "track:regions",
    section: "workspace",
    permission: PERMISSIONS.DASHBOARD_ACCESS,
  },
  {
    href: PATHS.EXPORTS,
    label: "Exports",
    icon: "track:exports",
    section: "workspace",
    permission: PERMISSIONS.DASHBOARD_ACCESS,
  },
  {
    href: PATHS.SETTINGS,
    label: "Settings",
    icon: "track:settings",
    section: "workspace",
    permission: PERMISSIONS.DASHBOARD_ACCESS,
  },
  {
    href: PATHS.ACCOUNT,
    label: "Account",
    icon: "track:account",
    section: "account",
  },
];

export function visibleNavItems(user: User | null): readonly NavItem[] {
  return NAV_ITEMS.filter((item) => !item.permission || hasPermission(user, item.permission));
}

/** `/` matches only itself; any other link also matches its nested routes (`/paths/123`). */
export function isNavActive(href: string, pathname: string): boolean {
  if (href === PATHS.HOME) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}
