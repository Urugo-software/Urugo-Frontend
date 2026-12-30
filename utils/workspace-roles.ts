import type { AuthRole, AuthUser } from "@/types/auth";

export type CustomerWorkspaceRole = "RENTER" | "LANDLORD";

export interface SwitchTargetWorkspace {
  role: CustomerWorkspaceRole;
  href: "/renter" | "/landlord";
}

type RoleBearingUser = Pick<AuthUser, "role" | "roles" | "isSuperAdmin" | "staffRoles"> | null | undefined;
type ActivationCheckUser =
  | Pick<AuthUser, "role" | "roles" | "emailVerified" | "mustChangePassword">
  | null
  | undefined;

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  readonly length?: number;
  key?(index: number): string | null;
}

const STAFF_ROLES: ReadonlySet<string> = new Set<AuthRole>([
  "SUPER_ADMIN",
  "BUSINESS",
  "DEVELOPER",
  "AGENT",
]);

const STAFF_WORKSPACE_ROLES: AuthRole[] = [
  "SUPER_ADMIN",
  "BUSINESS",
  "DEVELOPER",
];

const WORKSPACE_PREF_PREFIX = "urugo:preferred-workspace:";

function isNonEmptyRole(value: unknown): value is AuthRole {
  return typeof value === "string" && value.trim().length > 0 && value.trim() === value;
}

/**
 * Resolves effective account roles. Non-empty `user.roles` is authoritative;
 * legacy scalar `user.role` is used only when `user.roles` is empty.
 */
export function getEffectiveUserRoles(user: RoleBearingUser): AuthRole[] {
  if (!user) return [];
  const memberships = Array.isArray(user.roles)
    ? user.roles.filter(isNonEmptyRole)
    : [];
  if (memberships.length > 0) {
    return [...new Set(memberships)];
  }
  return isNonEmptyRole(user.role) ? [user.role] : [];
}

export function hasEffectiveRole(user: RoleBearingUser, role: AuthRole): boolean {
  return getEffectiveUserRoles(user).includes(role);
}

export function hasRenterRole(user: RoleBearingUser): boolean {
  return hasEffectiveRole(user, "RENTER");
}

export function hasLandlordRole(user: RoleBearingUser): boolean {
  return hasEffectiveRole(user, "LANDLORD");
}

export function hasStaffRole(user: RoleBearingUser): boolean {
  if (!user) return false;
  if (user.isSuperAdmin === true) return true;
  if (Array.isArray(user.staffRoles) && user.staffRoles.length > 0) return true;
  return getEffectiveUserRoles(user).some((role) => STAFF_ROLES.has(role));
}

export function canSwitchWorkspaces(user: RoleBearingUser): boolean {
  return !hasStaffRole(user) && hasRenterRole(user) && hasLandlordRole(user);
}

/** UI visibility helper mirroring backend eligibility (backend remains sole enforcement). */
export function canActivateLandlord(user: ActivationCheckUser): boolean {
  if (!user) return false;
  if (!user.emailVerified || user.mustChangePassword) return false;
  if (hasStaffRole(user)) return false;
  return hasRenterRole(user) && !hasLandlordRole(user);
}

export function getActiveWorkspaceFromPath(
  pathname: string | null | undefined,
): CustomerWorkspaceRole | null {
  if (!pathname) return null;
  if (pathname === "/landlord" || pathname.startsWith("/landlord/")) return "LANDLORD";
  if (pathname === "/renter" || pathname.startsWith("/renter/")) return "RENTER";
  return null;
}

export function getSwitchTargetWorkspace(
  pathname: string | null | undefined,
  user: RoleBearingUser,
): SwitchTargetWorkspace | null {
  if (!canSwitchWorkspaces(user)) return null;
  const active = getActiveWorkspaceFromPath(pathname);
  if (active === "RENTER") return { role: "LANDLORD", href: "/landlord" };
  if (active === "LANDLORD") return { role: "RENTER", href: "/renter" };
  return null;
}

export function requiredRolesForPath(pathname: string): AuthRole[] | null {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return STAFF_WORKSPACE_ROLES;
  }
  if (pathname === "/landlord" || pathname.startsWith("/landlord/")) {
    return ["LANDLORD"];
  }
  if (pathname === "/renter" || pathname.startsWith("/renter/")) {
    return ["RENTER"];
  }
  if (pathname === "/home-seeker" || pathname.startsWith("/home-seeker/")) {
    return [];
  }
  return null;
}

export function isAuthorizedForPath(user: RoleBearingUser, pathname: string): boolean {
  if (!user) return false;
  const required = requiredRolesForPath(pathname);
  if (!required) return true;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (user.isSuperAdmin === true) return true;
    if (Array.isArray(user.staffRoles) && user.staffRoles.length > 0) return true;
  }
  const roles = new Set(getEffectiveUserRoles(user));
  return required.some((role) => roles.has(role));
}

export function isSafeNextPath(nextPath: string | null | undefined): nextPath is string {
  if (typeof nextPath !== "string") return false;
  const trimmed = nextPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return false;
  if (/[\\\x00-\x1f\x7f]/.test(trimmed)) return false;

  const rawPath = trimmed.split("?")[0]?.split("#")[0] ?? trimmed;
  if (/%2e|%2f|%5c|%00/i.test(rawPath)) return false;

  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(rawPath);
  } catch {
    return false;
  }
  if (/[\\\x00-\x1f\x7f]/.test(decodedPath) || decodedPath.startsWith("//")) return false;
  if (/%2e|%2f|%5c/i.test(decodedPath)) return false;

  const segments = decodedPath.split("/");
  if (segments.some((segment) => segment === "." || segment === "..")) return false;
  if (decodedPath === "/auth" || decodedPath.startsWith("/auth/")) return false;
  return true;
}

export function resolvePostLoginRoute(
  user: RoleBearingUser,
  options?: {
    nextPath?: string | null;
    preferredWorkspace?: CustomerWorkspaceRole | null;
  },
): string {
  if (!user) return "/";
  const roles = getEffectiveUserRoles(user);

  const rawNext = options?.nextPath?.trim();
  if (rawNext === "/auth/activate" && !hasStaffRole(user)) {
    return "/auth/activate";
  }
  if (isSafeNextPath(rawNext)) {
    const pathOnly = rawNext.split("?")[0]?.split("#")[0] ?? rawNext;
    if (requiredRolesForPath(pathOnly) !== null && isAuthorizedForPath(user, pathOnly)) {
      return rawNext;
    }
  }

  const preferred = options?.preferredWorkspace;
  if (
    !hasStaffRole(user) &&
    (preferred === "RENTER" || preferred === "LANDLORD") &&
    roles.includes(preferred)
  ) {
    return preferred === "LANDLORD" ? "/landlord" : "/renter";
  }

  if (
    user.isSuperAdmin === true ||
    (Array.isArray(user.staffRoles) && user.staffRoles.length > 0) ||
    roles.includes("SUPER_ADMIN") ||
    roles.includes("BUSINESS") ||
    roles.includes("DEVELOPER")
  ) return "/admin";
  if (roles.includes("RENTER") && !roles.includes("LANDLORD")) return "/renter";
  if (roles.includes("LANDLORD") && !roles.includes("RENTER")) return "/landlord";
  if (roles.includes("RENTER") && roles.includes("LANDLORD")) {
    return user.role === "LANDLORD" ? "/landlord" : "/renter";
  }
  return "/";
}

function getBrowserStorage(override?: StorageLike | null): StorageLike | null {
  if (override !== undefined) return override;
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readWorkspacePreference(
  userId: string | null | undefined,
  storage?: StorageLike | null,
): CustomerWorkspaceRole | null {
  const store = getBrowserStorage(storage);
  if (!store || !userId?.trim()) return null;
  try {
    const value = store.getItem(`${WORKSPACE_PREF_PREFIX}${userId.trim()}`);
    return value === "RENTER" || value === "LANDLORD" ? value : null;
  } catch {
    return null;
  }
}

export function writeWorkspacePreference(
  userId: string | null | undefined,
  workspace: CustomerWorkspaceRole,
  storage?: StorageLike | null,
): void {
  const store = getBrowserStorage(storage);
  if (!store || !userId?.trim()) return;
  if (workspace !== "RENTER" && workspace !== "LANDLORD") return;
  try {
    store.setItem(`${WORKSPACE_PREF_PREFIX}${userId.trim()}`, workspace);
  } catch {
    // Ignore storage quota/privacy restrictions; URL pathname remains authoritative.
  }
}

export function clearWorkspacePreference(
  userId?: string | null,
  storage?: StorageLike | null,
): void {
  const store = getBrowserStorage(storage);
  if (!store) return;
  try {
    if (userId?.trim()) {
      store.removeItem(`${WORKSPACE_PREF_PREFIX}${userId.trim()}`);
      return;
    }
    if (typeof store.length === "number" && typeof store.key === "function") {
      const keysToRemove: string[] = [];
      for (let i = 0; i < store.length; i += 1) {
        const key = store.key(i);
        if (key && key.startsWith(WORKSPACE_PREF_PREFIX)) {
          keysToRemove.push(key);
        }
      }
      for (const key of keysToRemove) {
        store.removeItem(key);
      }
    }
  } catch {
    // Ignore browser storage access errors during sign-out.
  }
}
