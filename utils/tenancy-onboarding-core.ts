import type { CreateLandlordLeasePayload, LeasePaymentFrequency } from "@/api/landlord-leases.api";
import type { PropertyMode, PropertyStatus, PropertyUnitDto, UnitListingMode } from "@/api/landlord-properties.api";

export interface OnboardingPropertyItem {
  id: string;
  name: string;
  address: string;
  city: string;
  district: string;
  mode?: PropertyMode | null;
  unitListingMode?: UnitListingMode | null;
  status?: PropertyStatus;
  isActive?: boolean;
  type?: string;
  expectedMonthlyRentRwf?: number;
  securityDepositRwf?: number;
}

export type OnboardingStepId =
  | "renter"
  | "obligation"
  | "property"
  | "terms"
  | "agreement"
  | "confirm";

export interface OnboardingTermsDraft {
  monthlyRent: string;
  securityDeposit: string;
  paymentFrequency: LeasePaymentFrequency;
  paymentDueDay: string;
  startDate: string;
  firstPaymentDate: string;
  chargeMoveInPeriod: "yes" | "no" | "";
  moveInPeriodAmount: string;
  durationMonths: string;
  includesWater: boolean;
  includesElectricity: boolean;
  notes: string;
}

export interface PersistedInvitationSession {
  requestId: string;
  createdAt: string;
}

const INVITATION_SESSION_KEY = "urugo.landlord.onboarding.invitation";

export function loadPersistedInvitationSession(): PersistedInvitationSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(INVITATION_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedInvitationSession>;
    if (typeof parsed.requestId === "string" && parsed.requestId.trim()) {
      return { requestId: parsed.requestId.trim(), createdAt: parsed.createdAt ?? "" };
    }
    return null;
  } catch {
    return null;
  }
}

export function savePersistedInvitationSession(session: PersistedInvitationSession | null): void {
  if (typeof window === "undefined") return;
  try {
    if (!session) {
      window.sessionStorage.removeItem(INVITATION_SESSION_KEY);
      return;
    }
    window.sessionStorage.setItem(INVITATION_SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors in private browsing modes.
  }
}

export function isPropertyEligibleForOnboarding(property: OnboardingPropertyItem): boolean {
  if (property.isActive === false) return false;
  if (property.mode === "MULTI_UNIT") {
    if (property.unitListingMode === "SIMILAR") return property.status === "AVAILABLE";
    if (property.unitListingMode === "DIFFERENT") {
      return property.status === "AVAILABLE" || property.status === "DRAFT";
    }
    return false;
  }
  return property.status === "AVAILABLE";
}

export function isUnitEligibleForOnboarding(unit: PropertyUnitDto): boolean {
  if (!unit.isActive) return false;
  const hasReservingLease = (unit.leases ?? []).some((lease) =>
    ["PENDING", "ACTIVE", "GRACE_PERIOD"].includes(lease.status),
  );
  return !hasReservingLease;
}

export function buildAddRenterHref(
  propertyId: string,
  unitId?: string | null,
): string {
  const params = new URLSearchParams();
  const cleanPropertyId = propertyId.trim();
  if (cleanPropertyId) params.set("propertyId", cleanPropertyId);
  const cleanUnitId = unitId?.trim();
  if (cleanPropertyId && cleanUnitId) params.set("unitId", cleanUnitId);
  const query = params.toString();
  return query ? `/landlord/renters/add?${query}` : "/landlord/renters/add";
}

export function computeEndDateFromDuration(
  startDateStr: string,
  durationMonthsStr: string,
): string | null {
  const trimmedDuration = durationMonthsStr.trim();
  if (!trimmedDuration || !startDateStr.trim()) return null;
  const months = Number(trimmedDuration);
  if (!Number.isInteger(months) || months < 1) return null;
  const start = new Date(`${startDateStr.trim()}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime())) return null;
  const end = new Date(start.getTime());
  end.setUTCMonth(end.getUTCMonth() + months);
  return end.toISOString().slice(0, 10);
}

export function isAgreementConfirmedByBoth(
  agreement: {
    status?: string | null;
    currentVersionId?: string | null;
    isCurrentVersionLegacy?: boolean;
    confirmations?: Array<{ party: string; versionId: string }>;
  } | null | undefined,
): boolean {
  if (!agreement || agreement.status !== "CONFIRMED_BY_BOTH") return false;
  if (!agreement.currentVersionId || agreement.isCurrentVersionLegacy) return false;
  const confs = agreement.confirmations ?? [];
  const hasLandlord = confs.some(
    (c) => c.party === "LANDLORD" && c.versionId === agreement.currentVersionId,
  );
  const hasRenter = confs.some(
    (c) => c.party === "RENTER" && c.versionId === agreement.currentVersionId,
  );
  return hasLandlord && hasRenter;
}

export function buildLeaseCreatePayload(input: {
  renterId: string;
  property: OnboardingPropertyItem;
  unit: PropertyUnitDto | null;
  terms: OnboardingTermsDraft;
}): { valid: true; payload: CreateLandlordLeasePayload } | { valid: false; field: string; code: string } {
  const rent = Number(input.terms.monthlyRent.trim());
  if (!Number.isInteger(rent) || rent <= 0) {
    return { valid: false, field: "monthlyRent", code: "invalidRent" };
  }

  let deposit: number | undefined;
  const depositRaw = input.terms.securityDeposit.trim();
  if (depositRaw !== "") {
    const parsed = Number(depositRaw);
    if (!Number.isInteger(parsed) || parsed < 0) {
      return { valid: false, field: "securityDeposit", code: "invalidDeposit" };
    }
    deposit = parsed;
  }

  let dueDay: number | null = null;
  const dueRaw = input.terms.paymentDueDay.trim();
  if (dueRaw !== "") {
    const parsed = Number(dueRaw);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 31) {
      return { valid: false, field: "paymentDueDay", code: "invalidDueDay" };
    }
    dueDay = parsed;
  }

  const startDate = input.terms.startDate.trim();
  if (!startDate || Number.isNaN(Date.parse(startDate))) {
    return { valid: false, field: "startDate", code: "invalidStartDate" };
  }

  const firstPaymentDate = (input.terms.firstPaymentDate ?? "").trim();
  if (firstPaymentDate !== "") {
    if (Number.isNaN(Date.parse(firstPaymentDate)) || firstPaymentDate < startDate) {
      return { valid: false, field: "firstPaymentDate", code: "invalidFirstPaymentDate" };
    }
  }

  const hasGap = Boolean(firstPaymentDate && firstPaymentDate > startDate);
  let moveInPeriodAmount: number | null | undefined = undefined;
  if (hasGap) {
    if (input.terms.chargeMoveInPeriod === "yes") {
      const parsedMoveIn = Number((input.terms.moveInPeriodAmount ?? "").trim());
      if (!Number.isInteger(parsedMoveIn) || parsedMoveIn <= 0 || parsedMoveIn > 2_000_000_000) {
        return { valid: false, field: "moveInPeriodAmount", code: "invalidMoveInAmount" };
      }
      moveInPeriodAmount = parsedMoveIn;
    } else {
      moveInPeriodAmount = null;
    }
  }

  const durationRaw = input.terms.durationMonths.trim();
  if (durationRaw !== "") {
    const months = Number(durationRaw);
    if (!Number.isInteger(months) || months < 1 || months > 120) {
      return { valid: false, field: "durationMonths", code: "invalidDuration" };
    }
  }

  const endDate = computeEndDateFromDuration(startDate, durationRaw);
  const notes = input.terms.notes.trim() || null;

  return {
    valid: true,
    payload: {
      propertyId: input.property.id,
      ...(input.property.mode === "MULTI_UNIT" && input.unit
        ? { unitId: input.unit.id }
        : {}),
      renterId: input.renterId,
      startDate,
      endDate,
      ...(firstPaymentDate ? { billingStartDate: firstPaymentDate } : {}),
      ...(moveInPeriodAmount !== undefined ? { moveInPeriodAmount } : {}),
      monthlyRent: rent,
      ...(deposit !== undefined ? { securityDeposit: deposit } : {}),
      paymentFrequency: input.terms.paymentFrequency,
      paymentDueDay: dueDay,
      includesWater: input.terms.includesWater,
      includesElectricity: input.terms.includesElectricity,
      notes,
    },
  };
}

export function buildLeasePayloadSignature(payload: CreateLandlordLeasePayload): string {
  return JSON.stringify({
    propertyId: payload.propertyId,
    unitId: payload.unitId ?? null,
    renterId: payload.renterId,
    startDate: payload.startDate,
    endDate: payload.endDate ?? null,
    monthlyRent: payload.monthlyRent ?? null,
    securityDeposit: payload.securityDeposit ?? null,
    paymentFrequency: payload.paymentFrequency ?? "MONTHLY",
    paymentDueDay: payload.paymentDueDay ?? null,
    includesWater: payload.includesWater ?? false,
    includesElectricity: payload.includesElectricity ?? false,
    notes: payload.notes ?? null,
  });
}
