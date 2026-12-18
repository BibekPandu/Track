import type { User } from "@/lib/auth-store";

/** Permission keys enforced by the backend (see docs/DASHBOARD_STRUCTURE_PLAN.md). */
export const PERMISSIONS = {
  DASHBOARD_ACCESS: "dashboard:access",
  USERS_READ: "users:read",
  USERS_MANAGE: "users:manage",
  ROLES_READ: "roles:read",
  ROLES_MANAGE: "roles:manage",
  AUDIT_READ: "audit:read",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

type Subject = Pick<User, "role" | "permissions"> | null | undefined;

/** UI convenience only: the backend enforces every permission. ADMIN holds every permission. */
export function hasPermission(user: Subject, permission: Permission): boolean {
  return !!user && (user.role === "ADMIN" || user.permissions.includes(permission));
}

export const canAccessDashboard = (user: Subject): boolean =>
  hasPermission(user, PERMISSIONS.DASHBOARD_ACCESS);

export const PERMISSION_LABELS: Record<Permission, string> = {
  "dashboard:access": "Use the dashboard",
  "users:read": "View users",
  "users:manage": "Manage staff and account status",
  "roles:read": "View roles",
  "roles:manage": "Create, edit and update roles",
  "audit:read": "View the audit log",
};

export const permissionLabel = (key: string): string =>
  (PERMISSION_LABELS as Record<string, string>)[key] ?? key;
