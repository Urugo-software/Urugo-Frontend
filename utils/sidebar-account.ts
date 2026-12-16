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
  ADMIN: "admin",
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

export function resolveSidebarAccount(
  user: Pick<AuthUser, "name" | "email" | "role"> | null | undefined,
): SidebarAccountInfo {
  const displayName = user?.name?.trim() ?? "";
  const email = user?.email?.trim() ?? "";
  const roleKey = user?.role ? (ROLE_KEY_MAP[user.role] ?? "member") : "member";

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
