import type {
  AdminActionCategory,
  AdminPermission,
  SystemRole,
} from "@/types/admin";

export type OperationPolicyKey =
  | "view_directory"
  | "routine_case_update"
  | "update_public_content"
  | "verify_property"
  | "moderate_listing"
  | "resolve_dispute"
  | "mediate_renter_history"
  | "restrict_user"
  | "emergency_lockout"
  | "initiate_association_consent"
  | "initiate_property_consent"
  | "initiate_service_mode_consent"
  | "initiate_lease_edit_consent"
  | "request_financial_adjustment"
  | "suspend_active_user"
  | "manage_admin_account"
  | "toggle_maintenance_mode";

export interface OperationPolicy {
  category: AdminActionCategory;
  permission: AdminPermission;
  reasonRequired: boolean;
  evidenceRequired: boolean;
  requiresLandlordConsent: boolean;
  requiresRenterConsent: boolean;
  requiresExplicitConfirmation: boolean;
}

import type { AuthUser } from "@/types/auth";

/**
 * Stable module.action permission identifiers mirrored from the backend.
 * Frontend checks are UX-only; the backend is always authoritative.
 */
export const STAFF_PERMISSIONS = [
  "users.view",
  "users.create",
  "users.update",
  "users.message",
  "users.ban",
  "users.delete",
  "properties.view",
  "properties.create",
  "properties.update",
  "properties.toggle_status",
  "properties.delete",
  "properties.review",
  "leases.view",
  "payments.view",
  "payments.manage",
  "moderation.view",
  "moderation.manage",
  "reports.view",
  "audit_logs.view",
  "settings.view",
  "settings.manage",
  "staff.view",
  "staff.manage",
  "roles.view",
  "roles.manage",
  "integrations.view",
  "integrations.manage",
  "ai.view",
  "ai.manage",
  "ai.credentials.manage",
  "delegations.requests.view",
  "delegations.requests.create",
  "delegations.requests.cancel",
  "delegations.grants.view",
  "delegations.grants.revoke",
  "delegations.execute.properties",
  "delegations.execute.units",
  "delegations.execute.renters",
  "delegations.execute.leases",
  "delegations.execute.agreements",
] as const;

export type StaffPermission = (typeof STAFF_PERMISSIONS)[number];

/**
 * UX-only helper checking backend-supplied session permissions.
 * SUPER_ADMIN always passes; restricted staff roles are denied by default.
 */
export function hasSessionPermission(
  user: Pick<AuthUser, "isSuperAdmin" | "permissions" | "role" | "roles"> | null | undefined,
  permission: StaffPermission,
): boolean {
  if (!user) return false;
  if (
    user.isSuperAdmin === true ||
    user.role === "SUPER_ADMIN" ||
    (Array.isArray(user.roles) && user.roles.includes("SUPER_ADMIN"))
  ) {
    return true;
  }
  return Array.isArray(user.permissions) && user.permissions.includes(permission);
}

/**
 * Filters platform admin sidebar navigation items by backend-supplied session permissions.
 * UX-only: backend authorization remains strictly authoritative.
 */
export function filterAdminNavItemsByPermissions<
  T extends { requiredPermissions?: readonly StaffPermission[]; superAdminOnly?: boolean },
>(
  items: readonly T[],
  user: Pick<AuthUser, "isSuperAdmin" | "permissions" | "role" | "roles"> | null | undefined,
): T[] {
  if (!user) return [];
  const isSuperAdmin =
    user.isSuperAdmin === true ||
    user.role === "SUPER_ADMIN" ||
    (Array.isArray(user.roles) && user.roles.includes("SUPER_ADMIN"));
  if (isSuperAdmin) {
    return [...items];
  }
  return items.filter((item) => {
    if (item.superAdminOnly) return false;
    if (!item.requiredPermissions || item.requiredPermissions.length === 0) return false;
    return item.requiredPermissions.some((perm) => hasSessionPermission(user, perm));
  });
}

/**
 * Centralized role capability map.
 * Keeping capabilities table-driven lets future specialized staff roles
 * receive explicit server-backed grants without rewriting route guards.
 */
export const ROLE_CAPABILITIES: Record<
  SystemRole,
  readonly AdminPermission[]
> = {
  SUPER_ADMIN: [
    "admin:access",
    "users:manage",
    "properties:verify",
    "properties:moderate",
    "tenancies:intervene",
    "leases:intervene",
    "renter_history:mediate",
    "payments:investigate",
    "payments:request_adjustment",
    "cases:resolve",
    "public_content:manage",
    "settings:manage",
    "audit:view",
    "approvals:initiate",
  ],
  // BUSINESS and DEVELOPER start with zero default permissions until approved.
  BUSINESS: [],
  DEVELOPER: [],
  LANDLORD: ["consent:respond"],
  RENTER: ["consent:respond"],
};

export const OPERATION_POLICIES: Record<OperationPolicyKey, OperationPolicy> = {
  view_directory: {
    category: "view",
    permission: "admin:access",
    reasonRequired: false,
    evidenceRequired: false,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: false,
  },
  routine_case_update: {
    category: "routine",
    permission: "cases:resolve",
    reasonRequired: false,
    evidenceRequired: false,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: false,
  },
  update_public_content: {
    category: "routine",
    permission: "public_content:manage",
    reasonRequired: true,
    evidenceRequired: false,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: false,
  },
  verify_property: {
    category: "sensitive",
    permission: "properties:verify",
    reasonRequired: true,
    evidenceRequired: false,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: true,
  },
  moderate_listing: {
    category: "sensitive",
    permission: "properties:moderate",
    reasonRequired: true,
    evidenceRequired: false,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: true,
  },
  resolve_dispute: {
    category: "sensitive",
    permission: "cases:resolve",
    reasonRequired: true,
    evidenceRequired: false,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: true,
  },
  mediate_renter_history: {
    category: "sensitive",
    permission: "renter_history:mediate",
    reasonRequired: true,
    evidenceRequired: true,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: true,
  },
  restrict_user: {
    category: "sensitive",
    permission: "users:manage",
    reasonRequired: true,
    evidenceRequired: false,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: true,
  },
  emergency_lockout: {
    category: "sensitive",
    permission: "users:manage",
    reasonRequired: true,
    evidenceRequired: true,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: true,
  },
  initiate_association_consent: {
    category: "consent_required",
    permission: "approvals:initiate",
    reasonRequired: true,
    evidenceRequired: false,
    requiresLandlordConsent: true,
    requiresRenterConsent: true,
    requiresExplicitConfirmation: true,
  },
  initiate_property_consent: {
    category: "consent_required",
    permission: "approvals:initiate",
    reasonRequired: true,
    evidenceRequired: true,
    requiresLandlordConsent: true,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: true,
  },
  initiate_service_mode_consent: {
    category: "consent_required",
    permission: "approvals:initiate",
    reasonRequired: true,
    evidenceRequired: false,
    requiresLandlordConsent: true,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: true,
  },
  initiate_lease_edit_consent: {
    category: "consent_required",
    permission: "leases:intervene",
    reasonRequired: true,
    evidenceRequired: true,
    requiresLandlordConsent: true,
    requiresRenterConsent: true,
    requiresExplicitConfirmation: true,
  },
  request_financial_adjustment: {
    category: "restricted",
    permission: "payments:request_adjustment",
    reasonRequired: true,
    evidenceRequired: true,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: true,
  },
  suspend_active_user: {
    category: "restricted",
    permission: "users:manage",
    reasonRequired: true,
    evidenceRequired: true,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: true,
  },
  manage_admin_account: {
    category: "restricted",
    permission: "users:manage",
    reasonRequired: true,
    evidenceRequired: false,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: true,
  },
  toggle_maintenance_mode: {
    category: "restricted",
    permission: "settings:manage",
    reasonRequired: true,
    evidenceRequired: false,
    requiresLandlordConsent: false,
    requiresRenterConsent: false,
    requiresExplicitConfirmation: true,
  },
};

export function hasRolePermission(
  role: SystemRole,
  permission: AdminPermission,
): boolean {
  return ROLE_CAPABILITIES[role]?.includes(permission) ?? false;
}

export function assertAdminPermission(
  role: SystemRole,
  permission: AdminPermission,
): void {
  if (!hasRolePermission(role, permission)) {
    throw new Error(
      `Role "${role}" is not authorized for "${permission}".`,
    );
  }
}

export function validatePolicyInput(
  policyKey: OperationPolicyKey,
  input: { reason?: string; evidenceRef?: string },
): { valid: boolean; error?: string } {
  const policy = OPERATION_POLICIES[policyKey];
  if (policy.reasonRequired && (!input.reason || input.reason.trim().length < 5)) {
    return {
      valid: false,
      error: "A clear administrative reason (at least 5 characters) is required.",
    };
  }
  if (
    policy.evidenceRequired &&
    (!input.evidenceRef || input.evidenceRef.trim().length < 3)
  ) {
    return {
      valid: false,
      error: "Supporting evidence or reference is required for this operation.",
    };
  }
  return { valid: true };
}

export function normalizeSystemRole(raw?: string | null): SystemRole {
  const upper = raw?.trim().toUpperCase();
  if (upper === "SUPER_ADMIN") return "SUPER_ADMIN";
  if (upper === "BUSINESS") return "BUSINESS";
  if (upper === "DEVELOPER") return "DEVELOPER";
  if (upper === "RENTER") return "RENTER";
  return "LANDLORD";
}
