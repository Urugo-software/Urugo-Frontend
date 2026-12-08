import type { LandlordRenterLease } from "@/types/landlord-renter";

export function toSafeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;

  // Same-origin paths are safe; protocol-relative URLs are not.
  if (value.startsWith("/") && !value.startsWith("//")) return value;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export function isActiveLease(lease: LandlordRenterLease): boolean {
  return lease.status === "ACTIVE" || lease.status === "GRACE_PERIOD";
}

export function isPendingLease(lease: LandlordRenterLease): boolean {
  return lease.status === "PENDING";
}

function leaseStartTime(lease: LandlordRenterLease): number {
  const time = new Date(lease.startDate).getTime();
  return Number.isNaN(time) ? 0 : time;
}

export function sortLeasesByStartDateDesc(
  leases: LandlordRenterLease[],
): LandlordRenterLease[] {
  return [...leases].sort(
    (a, b) => leaseStartTime(b) - leaseStartTime(a) || a.id.localeCompare(b.id),
  );
}

export interface RenterTenancySummary {
  activeLeases: LandlordRenterLease[];
  pendingLeases: LandlordRenterLease[];
  historicalLeases: LandlordRenterLease[];
  primaryLease: LandlordRenterLease | null;
  activeCount: number;
  totalActiveMonthlyRent: number;
}

export function summarizeRenterTenancies(
  leases: LandlordRenterLease[],
): RenterTenancySummary {
  const sortedLeases = sortLeasesByStartDateDesc(leases);
  const activeLeases = sortedLeases.filter(isActiveLease);
  const pendingLeases = sortedLeases.filter(isPendingLease);
  const historicalLeases = sortedLeases.filter(
    (lease) => !isActiveLease(lease) && !isPendingLease(lease),
  );

  return {
    activeLeases,
    pendingLeases,
    historicalLeases,
    primaryLease: activeLeases[0] ?? pendingLeases[0] ?? historicalLeases[0] ?? null,
    activeCount: activeLeases.length,
    totalActiveMonthlyRent: activeLeases.reduce(
      (total, lease) => total + lease.monthlyRent,
      0,
    ),
  };
}

export function deriveFallbackRenterRemovalEligibility(input: {
  emailVerified: boolean;
  registrationStatus?:
    | "PENDING_INVITATION"
    | "PENDING_PASSWORD_SETUP"
    | "PENDING_MANUAL_ACTIVATION"
    | "ACTIVATED"
    | "CANCELLED"
    | "EXPIRED";
  associationStatus: "ACTIVE" | "ENDED" | null;
  leases: LandlordRenterLease[];
}): {
  canRemove: boolean;
  canCancelRegistration: boolean;
  blockReason:
    | "NO_ACTIVE_ASSOCIATION"
    | "INCOMPLETE_REGISTRATION"
    | "UNACTIVATED_INVITATION"
    | "HAS_ACTIVE_LEASE"
    | "HAS_PENDING_LEASE"
    | "HAS_HISTORICAL_LEASE"
    | "HAS_PENDING_ONBOARDING"
    | null;
} {
  const summary = summarizeRenterTenancies(input.leases);
  if (summary.activeLeases.length > 0) {
    return { canRemove: false, canCancelRegistration: false, blockReason: "HAS_ACTIVE_LEASE" };
  }
  if (summary.pendingLeases.length > 0) {
    return { canRemove: false, canCancelRegistration: false, blockReason: "HAS_PENDING_LEASE" };
  }
  if (summary.historicalLeases.length > 0) {
    return { canRemove: false, canCancelRegistration: false, blockReason: "HAS_HISTORICAL_LEASE" };
  }

  const regStatus =
    input.registrationStatus ??
    (input.emailVerified ? "ACTIVATED" : "PENDING_MANUAL_ACTIVATION");
  const isIncomplete =
    regStatus === "PENDING_INVITATION" ||
    regStatus === "PENDING_PASSWORD_SETUP" ||
    regStatus === "PENDING_MANUAL_ACTIVATION";

  if (isIncomplete) {
    const canCancel = input.associationStatus === "ACTIVE" || regStatus === "PENDING_INVITATION";
    if (!canCancel) {
      return { canRemove: false, canCancelRegistration: false, blockReason: "NO_ACTIVE_ASSOCIATION" };
    }
    return {
      canRemove: false,
      canCancelRegistration: true,
      blockReason:
        regStatus === "PENDING_MANUAL_ACTIVATION"
          ? "UNACTIVATED_INVITATION"
          : regStatus === "PENDING_INVITATION"
            ? "HAS_PENDING_ONBOARDING"
            : "INCOMPLETE_REGISTRATION",
    };
  }

  if (input.associationStatus !== "ACTIVE") {
    return { canRemove: false, canCancelRegistration: false, blockReason: "NO_ACTIVE_ASSOCIATION" };
  }
  return { canRemove: true, canCancelRegistration: false, blockReason: null };
}
