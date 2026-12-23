export type BackendLeaseStatus =
  | "PENDING"
  | "ACTIVE"
  | "GRACE_PERIOD"
  | "INACTIVE"
  | "EXPIRED"
  | "TERMINATED";

export type BackendPaymentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PAID"
  | "OVERDUE"
  | "PARTIAL"
  | "FAILED"
  | "CANCELLED"
  | "EXPIRED"
  | "REFUNDED"
  | "REVERSED"
  | "GRACE";

export type LeaseBadgeTone = "success" | "warning" | "danger" | "info" | "neutral";

/**
 * Mirrors backend `allowedLandlordLeaseTransitions` in `lease.service.ts` 1-to-1.
 */
export const ALLOWED_LANDLORD_LEASE_TRANSITIONS: Record<
  BackendLeaseStatus,
  readonly BackendLeaseStatus[]
> = {
  PENDING: ["ACTIVE", "INACTIVE"],
  ACTIVE: ["GRACE_PERIOD", "TERMINATED", "INACTIVE"],
  GRACE_PERIOD: ["ACTIVE", "TERMINATED", "EXPIRED"],
  INACTIVE: ["PENDING"],
  TERMINATED: [],
  EXPIRED: [],
};

export function getAvailableTenancyTransitions(
  status: BackendLeaseStatus,
): readonly BackendLeaseStatus[] {
  return ALLOWED_LANDLORD_LEASE_TRANSITIONS[status] ?? [];
}

export function isReservingLeaseStatus(status: BackendLeaseStatus): boolean {
  return status === "PENDING" || status === "ACTIVE" || status === "GRACE_PERIOD";
}

export function isClosingLeaseTransition(status: BackendLeaseStatus): boolean {
  return status === "TERMINATED" || status === "EXPIRED" || status === "INACTIVE";
}

export function getLeaseStatusTone(status: BackendLeaseStatus): LeaseBadgeTone {
  switch (status) {
    case "ACTIVE":
      return "success";
    case "PENDING":
      return "info";
    case "GRACE_PERIOD":
      return "warning";
    case "TERMINATED":
      return "danger";
    case "EXPIRED":
    case "INACTIVE":
    default:
      return "neutral";
  }
}

export type BackendAgreementStatus =
  | "DRAFT"
  | "SENT_FOR_REVIEW"
  | "CHANGES_REQUESTED"
  | "APPROVED"
  | "CONFIRMED_BY_BOTH";

export const EXTENDABLE_LEASE_STATUSES: readonly BackendLeaseStatus[] = [
  "PENDING",
  "ACTIVE",
  "GRACE_PERIOD",
  "EXPIRED",
];

export function canExtendLeaseStatus(status: BackendLeaseStatus): boolean {
  return EXTENDABLE_LEASE_STATUSES.includes(status);
}

export function getAgreementStatusTone(status: BackendAgreementStatus): LeaseBadgeTone {
  switch (status) {
    case "APPROVED":
    case "CONFIRMED_BY_BOTH":
      return "success";
    case "SENT_FOR_REVIEW":
      return "info";
    case "CHANGES_REQUESTED":
      return "warning";
    case "DRAFT":
    default:
      return "neutral";
  }
}

function toIsoDateOnly(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addMonthsToIsoDate(baseIso: string, months: number): string {
  const base = new Date(`${baseIso.slice(0, 10)}T00:00:00.000Z`);
  if (Number.isNaN(base.getTime())) return baseIso;
  const targetDay = base.getUTCDate();
  base.setUTCDate(1);
  base.setUTCMonth(base.getUTCMonth() + months);
  const lastDayOfMonth = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 1, 0)).getUTCDate();
  base.setUTCDate(Math.min(targetDay, lastDayOfMonth));
  return toIsoDateOnly(base);
}

export function getMinimumExtensionDateIso(
  lease: { status: BackendLeaseStatus; startDate: string; endDate: string | null },
  now: Date = new Date(),
): string {
  const candidates: number[] = [];
  const start = new Date(lease.startDate);
  if (!Number.isNaN(start.getTime())) candidates.push(start.getTime());
  if (lease.endDate) {
    const end = new Date(lease.endDate);
    if (!Number.isNaN(end.getTime())) candidates.push(end.getTime());
  }
  if (lease.status === "EXPIRED" || lease.status === "GRACE_PERIOD") {
    candidates.push(now.getTime());
  }
  const baseMs = candidates.length > 0 ? Math.max(...candidates) : now.getTime();
  return toIsoDateOnly(new Date(baseMs + 86_400_000));
}

export function getPaymentStatusTone(status: BackendPaymentStatus): LeaseBadgeTone {
  switch (status) {
    case "PAID":
    case "CONFIRMED":
      return "success";
    case "PENDING":
    case "PARTIAL":
    case "GRACE":
    case "REFUNDED":
      return "warning";
    case "OVERDUE":
    case "FAILED":
    case "REVERSED":
      return "danger";
    case "CANCELLED":
    case "EXPIRED":
    default:
      return "neutral";
  }
}

export function formatLeasePropertyLocation(property: {
  address?: string | null;
  district?: string | null;
  city?: string | null;
}): string {
  const parts = [property.address, property.district, property.city]
    .map((p) => (typeof p === "string" ? p.trim() : ""))
    .filter(Boolean);
  return Array.from(new Set(parts)).join(", ");
}

export interface UnitLeaseSummaryRow<TUnit, TLease> {
  unit: TUnit;
  activeLease: TLease | null;
  historicalCount: number;
}

export function pairUnitsWithLeases<
  TUnit extends { id: string; isActive: boolean },
  TLease extends { id: string; unitId: string | null; status: BackendLeaseStatus },
>(units: readonly TUnit[], leases: readonly TLease[]): UnitLeaseSummaryRow<TUnit, TLease>[] {
  const byUnit = new Map<string, TLease[]>();
  for (const lease of leases) {
    if (!lease.unitId) continue;
    const list = byUnit.get(lease.unitId) ?? [];
    list.push(lease);
    byUnit.set(lease.unitId, list);
  }

  return units.map((unit) => {
    const unitLeases = byUnit.get(unit.id) ?? [];
    const activeLease =
      unitLeases.find((l) => l.status === "ACTIVE") ??
      unitLeases.find((l) => l.status === "GRACE_PERIOD") ??
      unitLeases.find((l) => l.status === "PENDING") ??
      null;
    const historicalCount = unitLeases.filter((l) => !isReservingLeaseStatus(l.status)).length;
    return { unit, activeLease, historicalCount };
  });
}

export interface PropertyLeaseMetrics {
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  inactiveUnits: number;
  occupancyPct: number;
  monthlyRentRollRwf: number;
}

export function summarizePropertyLeaseMetrics<
  TUnit extends { id: string; isActive: boolean },
  TLease extends { id: string; unitId: string | null; status: BackendLeaseStatus; monthlyRent: number },
>(
  rows: readonly UnitLeaseSummaryRow<TUnit, TLease>[],
  allPropertyLeases: readonly TLease[],
  isMultiUnit: boolean,
): PropertyLeaseMetrics {
  if (!isMultiUnit) {
    const activeLease = allPropertyLeases.find((l) => isReservingLeaseStatus(l.status)) ?? null;
    const occupied = activeLease ? 1 : 0;
    return {
      totalUnits: 1,
      occupiedUnits: occupied,
      vacantUnits: 1 - occupied,
      inactiveUnits: 0,
      occupancyPct: occupied * 100,
      monthlyRentRollRwf: activeLease ? activeLease.monthlyRent : 0,
    };
  }

  const totalUnits = rows.length;
  let occupiedUnits = 0;
  let vacantUnits = 0;
  let inactiveUnits = 0;
  let monthlyRentRollRwf = 0;

  for (const row of rows) {
    if (row.activeLease) {
      occupiedUnits += 1;
      monthlyRentRollRwf += row.activeLease.monthlyRent;
    } else if (!row.unit.isActive) {
      inactiveUnits += 1;
    } else {
      vacantUnits += 1;
    }
  }

  const occupancyPct = totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0;
  return {
    totalUnits,
    occupiedUnits,
    vacantUnits,
    inactiveUnits,
    occupancyPct,
    monthlyRentRollRwf,
  };
}

export interface LeasePaymentSummary {
  totalCount: number;
  paidCount: number;
  pendingCount: number;
  overdueCount: number;
  totalPaidRwf: number;
  totalOutstandingRwf: number;
}

export function summarizeLeasePayments(
  payments: ReadonlyArray<{ amount: number; penaltyAmount?: number; status: BackendPaymentStatus }>,
): LeasePaymentSummary {
  let paidCount = 0;
  let pendingCount = 0;
  let overdueCount = 0;
  let totalPaidRwf = 0;
  let totalOutstandingRwf = 0;

  for (const payment of payments) {
    const due = payment.amount + (payment.penaltyAmount ?? 0);
    if (payment.status === "PAID" || payment.status === "CONFIRMED") {
      paidCount += 1;
      totalPaidRwf += payment.amount;
    } else if (
      payment.status === "CANCELLED" ||
      payment.status === "EXPIRED" ||
      payment.status === "REFUNDED" ||
      payment.status === "REVERSED"
    ) {
      continue;
    } else if (payment.status === "OVERDUE" || payment.status === "FAILED") {
      overdueCount += 1;
      totalOutstandingRwf += due;
    } else {
      pendingCount += 1;
      totalOutstandingRwf += due;
    }
  }

  return {
    totalCount: payments.length,
    paidCount,
    pendingCount,
    overdueCount,
    totalPaidRwf,
    totalOutstandingRwf,
  };
}
