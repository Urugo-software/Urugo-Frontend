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
