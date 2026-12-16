import type {
  AdminApprovalRequest,
  AdminUserRecord,
  ApprovalStatus,
} from "@/types/admin";
import type { LandlordServiceMode } from "@/types/landlord";

export const DEFAULT_APPROVAL_EXPIRY_DAYS = 7;

export type ServiceModeUserSnapshot = Pick<
  AdminUserRecord,
  "id" | "role" | "serviceMode"
>;

export interface ApprovalValidityContext {
  nowMs?: number;
  users?: readonly ServiceModeUserSnapshot[];
  currentServiceMode?: LandlordServiceMode | null;
}

export function buildExpiryIso(
  fromDate = new Date(),
  days = DEFAULT_APPROVAL_EXPIRY_DAYS,
): string {
  const next = new Date(fromDate.getTime());
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

export function isApprovalExpired(
  request: AdminApprovalRequest,
  nowMs = Date.now(),
): boolean {
  if (request.status === "Expired") return true;
  if (request.status !== "Pending Consent") return false;
  const expiryMs = Date.parse(request.expiresAt);
  return Number.isFinite(expiryMs) && nowMs > expiryMs;
}

export function computeApprovalStatus(
  request: AdminApprovalRequest,
  nowMs = Date.now(),
): ApprovalStatus {
  if (request.status === "Executed" || request.status === "Cancelled") {
    return request.status;
  }

  const landlordRejected =
    request.landlordConsent.required &&
    request.landlordConsent.status === "Rejected";
  const renterRejected =
    request.renterConsent.required &&
    request.renterConsent.status === "Rejected";

  if (landlordRejected || renterRejected || request.status === "Rejected") {
    return "Rejected";
  }

  if (isApprovalExpired(request, nowMs)) {
    return "Expired";
  }

  const landlordOk =
    !request.landlordConsent.required ||
    request.landlordConsent.status === "Approved";
  const renterOk =
    !request.renterConsent.required ||
    request.renterConsent.status === "Approved";

  return landlordOk && renterOk ? "Approved" : "Pending Consent";
}

/**
 * Returns true when an open landlord service-mode change request is no longer valid
 * (for example, the target landlord is already in Full Management mode).
 */
export function isServiceModeChangeStale(
  request: AdminApprovalRequest,
  context: Pick<ApprovalValidityContext, "users" | "currentServiceMode"> = {},
): boolean {
  if (request.actionType !== "landlord_service_mode_change") return false;
  const targetMode = request.payload.newServiceMode;
  if (!targetMode) return false;

  if (
    context.currentServiceMode &&
    context.currentServiceMode === targetMode
  ) {
    return true;
  }

  const landlordId =
    request.payload.landlordId ||
    request.landlordConsent.partyId ||
    request.targetId;
  if (!context.users || !landlordId) return false;

  const landlord = context.users.find((u) => u.id === landlordId);
  if (!landlord) return false;
  if (landlord.role !== "LANDLORD") return true;
  return landlord.serviceMode === targetMode;
}

/**
 * Evaluates live approval status while ensuring stale service-mode requests
 * are never treated as actionable pending approvals.
 */
export function getEffectiveApprovalStatus(
  request: AdminApprovalRequest,
  context: ApprovalValidityContext = {},
): ApprovalStatus {
  const baseStatus = computeApprovalStatus(request, context.nowMs);
  if (
    (baseStatus === "Pending Consent" || baseStatus === "Approved") &&
    isServiceModeChangeStale(request, context)
  ) {
    return "Cancelled";
  }
  return baseStatus;
}

export function isActionablePendingApproval(
  request: AdminApprovalRequest,
  context: ApprovalValidityContext = {},
): boolean {
  const status = getEffectiveApprovalStatus(request, context);
  return status === "Pending Consent" || status === "Approved";
}

/**
 * Validates creation of a landlord service-mode consent request:
 * - Only landlords currently in listing_only may request an upgrade to managed.
 * - Rejects no-op changes where the landlord is already on targetMode.
 * - Prevents duplicate active pending service-mode requests for the same landlord.
 */
export function validateServiceModeChangeRequest(input: {
  landlordId: string;
  newServiceMode?: LandlordServiceMode;
  users: readonly ServiceModeUserSnapshot[];
  approvals: readonly AdminApprovalRequest[];
  nowMs?: number;
}): { valid: true } | { valid: false; error: string } {
  const landlord = input.users.find((u) => u.id === input.landlordId);
  if (!landlord || landlord.role !== "LANDLORD") {
    return { valid: false, error: "Target landlord account was not found." };
  }
  if (!input.newServiceMode) {
    return { valid: false, error: "A target service mode is required." };
  }
  if (
    input.newServiceMode === "managed" &&
    landlord.serviceMode !== "listing_only"
  ) {
    return {
      valid: false,
      error: "Landlord is already in Full Management mode.",
    };
  }
  if (landlord.serviceMode === input.newServiceMode) {
    return {
      valid: false,
      error: "Landlord is already on the requested service mode.",
    };
  }

  const duplicate = input.approvals.find((req) => {
    if (req.actionType !== "landlord_service_mode_change") return false;
    const reqLandlordId =
      req.payload.landlordId || req.landlordConsent.partyId || req.targetId;
    if (reqLandlordId !== input.landlordId) return false;
    return isActionablePendingApproval(req, {
      nowMs: input.nowMs,
      users: input.users,
    });
  });

  if (duplicate) {
    return {
      valid: false,
      error: `An active service-mode consent request (${duplicate.id}) already exists for this landlord.`,
    };
  }

  return { valid: true };
}

/**
 * Filters approval requests actionable by a specific authenticated landlord or renter.
 * Prevents mock seed IDs or stale upgrade requests from leaking to unrelated or
 * already-upgraded accounts.
 */
export function filterActionablePartyConsents(
  approvals: readonly AdminApprovalRequest[],
  options: {
    party: "landlord" | "renter";
    currentUserId: string | null | undefined;
    currentServiceMode?: LandlordServiceMode | null;
    users?: readonly ServiceModeUserSnapshot[];
    nowMs?: number;
  },
): AdminApprovalRequest[] {
  const userId = options.currentUserId?.trim();
  if (!userId) return [];

  return approvals.filter((req) => {
    const effective = getEffectiveApprovalStatus(req, {
      nowMs: options.nowMs,
      users: options.users,
      currentServiceMode:
        options.party === "landlord" ? options.currentServiceMode : undefined,
    });
    if (effective !== "Pending Consent") return false;

    const consent =
      options.party === "landlord" ? req.landlordConsent : req.renterConsent;
    return (
      consent.required &&
      consent.status === "Pending" &&
      consent.partyId === userId
    );
  });
}

export function canExecuteApproval(
  request: AdminApprovalRequest,
  nowMs = Date.now(),
  context: Pick<ApprovalValidityContext, "users" | "currentServiceMode"> = {},
): { allowed: boolean; reason?: string } {
  if (isServiceModeChangeStale(request, context)) {
    return {
      allowed: false,
      reason: "Landlord is already on the requested service mode.",
    };
  }
  const status = computeApprovalStatus(request, nowMs);
  if (status === "Executed") {
    return { allowed: false, reason: "Request has already been executed." };
  }
  if (status === "Rejected") {
    return { allowed: false, reason: "A required party rejected the request." };
  }
  if (status === "Cancelled") {
    return { allowed: false, reason: "Request was cancelled by an administrator." };
  }
  if (status === "Expired") {
    return { allowed: false, reason: "Approval request has expired." };
  }
  if (status !== "Approved") {
    return {
      allowed: false,
      reason: "Required party consent has not been completed yet.",
    };
  }
  return { allowed: true };
}

export function applyPartyConsentDecision(
  request: AdminApprovalRequest,
  party: "landlord" | "renter",
  decision: "Approved" | "Rejected",
  note?: string,
  respondedAt = new Date().toISOString(),
): AdminApprovalRequest {
  const target =
    party === "landlord" ? request.landlordConsent : request.renterConsent;

  if (!target.required) {
    return request;
  }
  if (
    request.status === "Executed" ||
    request.status === "Cancelled" ||
    request.status === "Expired" ||
    request.status === "Rejected"
  ) {
    return request;
  }

  const updatedTarget = {
    ...target,
    status: decision,
    respondedAt,
    note: note?.trim() || target.note,
  };

  const next: AdminApprovalRequest = {
    ...request,
    landlordConsent:
      party === "landlord" ? updatedTarget : request.landlordConsent,
    renterConsent: party === "renter" ? updatedTarget : request.renterConsent,
  };

  return {
    ...next,
    status: computeApprovalStatus(next),
  };
}

export function getApprovingPartyNames(
  request: AdminApprovalRequest,
): string[] {
  const names: string[] = [];
  if (
    request.landlordConsent.required &&
    request.landlordConsent.status === "Approved"
  ) {
    names.push(`Landlord: ${request.landlordConsent.partyName}`);
  }
  if (
    request.renterConsent.required &&
    request.renterConsent.status === "Approved"
  ) {
    names.push(`Renter: ${request.renterConsent.partyName}`);
  }
  return names;
}
