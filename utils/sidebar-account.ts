import type { AuthRole, AuthUser } from "@/types/auth";

export type SidebarAccountRoleKey =
  | "superAdmin"
  | "admin"
  | "landlord"
  | "renter"
  | "homeSeeker"
  | "agent"
  | "member";

export interface SidebarAccountInfo {
  displayName: string;
  email: string;
  initials: string;
  roleKey: SidebarAccountRoleKey;
}

const ROLE_KEY_MAP: Record<AuthRole, SidebarAccountRoleKey> = {
  SUPER_ADMIN: "superAdmin",
  BUSINESS: "admin",
  DEVELOPER: "admin",
  LANDLORD: "landlord",
  RENTER: "renter",
  HOME_SEEKER: "homeSeeker",
  AGENT: "agent",
};

function computeInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function isStrictRole(value: unknown): value is AuthRole {
  return typeof value === "string" && value.trim().length > 0 && value.trim() === value;
}

function effectiveRolesForUser(
  user: (Pick<AuthUser, "role"> & { roles?: AuthRole[] }) | null | undefined,
): AuthRole[] {
  if (!user) return [];
  const list = Array.isArray(user.roles) ? user.roles.filter(isStrictRole) : [];
  if (list.length > 0) return [...new Set(list)];
  return isStrictRole(user.role) ? [user.role] : [];
}

function workspaceFromPath(pathname?: string | null): "LANDLORD" | "RENTER" | null {
  if (!pathname) return null;
  if (pathname === "/landlord" || pathname.startsWith("/landlord/")) return "LANDLORD";
  if (pathname === "/renter" || pathname.startsWith("/renter/")) return "RENTER";
  return null;
}

export function resolveSidebarAccount(
  user:
    | (Pick<AuthUser, "name" | "email" | "role"> & { roles?: AuthRole[] })
    | null
    | undefined,
  pathname?: string | null,
): SidebarAccountInfo {
  const displayName = user?.name?.trim() ?? "";
  const email = user?.email?.trim() ?? "";
  const effectiveRoles = effectiveRolesForUser(user);
  const pathWorkspace = workspaceFromPath(pathname);
  const activeRole: AuthRole | undefined =
    pathWorkspace && effectiveRoles.includes(pathWorkspace)
      ? pathWorkspace
      : effectiveRoles[0];
  const roleKey = activeRole ? (ROLE_KEY_MAP[activeRole] ?? "member") : "member";

  return {
    displayName,
    email,
    initials: computeInitials(displayName),
    roleKey,
  };
}

export function resolveSidebarBadgeCount(
  count: number | null | undefined,
): number | undefined {
  if (typeof count !== "number" || !Number.isFinite(count)) {
    return undefined;
  }
  const normalized = Math.floor(count);
  return normalized > 0 ? normalized : undefined;
}
