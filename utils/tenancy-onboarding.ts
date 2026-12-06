import type { CreateLandlordLeasePayload, LeasePaymentFrequency } from "@/api/landlord-leases.api";
import type { PropertyMode, PropertyStatus, PropertyUnitDto, UnitListingMode } from "@/api/landlord-properties.api";
import type { Agreement, AgreementArticle, AgreementLanguage } from "@/types/agreement.types";
import type { LandlordRenterView } from "@/types/landlord-renter";
import {
  buildAgreementVariableValues,
  generateConditionalStandardArticles,
  interpolateArticleContent,
  findUnresolvedPlaceholders,
} from "./agreement-utils";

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

export interface RenderedAgreementArticle {
  id: string;
  number: number;
  title: string;
  content: string;
  unresolvedTokens: string[];
}

export function generateOnboardingAgreementPreview(input: {
  landlordName: string;
  renter: LandlordRenterView;
  property: OnboardingPropertyItem;
  unit: PropertyUnitDto | null;
  terms: OnboardingTermsDraft;
  language: AgreementLanguage;
  customArticles?: AgreementArticle[];
}): {
  articles: RenderedAgreementArticle[];
  rawArticles: AgreementArticle[];
  hasSecurityDepositClause: boolean;
  isOpenEnded: boolean;
} {
  const rent = Math.max(0, Number(input.terms.monthlyRent) || 0);
  const deposit = input.terms.securityDeposit.trim()
    ? Math.max(0, Number(input.terms.securityDeposit) || 0)
    : 0;
  const dueDay = Number(input.terms.paymentDueDay) || 1;
  const durationMonths = input.terms.durationMonths.trim()
    ? Number(input.terms.durationMonths)
    : undefined;
  const endDate = computeEndDateFromDuration(
    input.terms.startDate,
    input.terms.durationMonths,
  );

  const agreementDraft: Agreement = {
    id: "preview",
    referenceNumber: "PREVIEW",
    landlord: {
      name: input.landlordName || "Landlord",
      phone: "",
      nationalId: "",
      email: "",
    },
    renter: {
      name: input.renter.name,
      phone: input.renter.phone,
      nationalId: "",
      email: "",
    },
    property: {
      id: input.property.id,
      name: input.property.name,
      unitNumber: input.unit?.displayName || input.property.name,
      address: `${input.property.address}, ${input.property.city}`,
      district: input.property.district,
      propertyType: input.property.type ?? "RESIDENTIAL",
    },
    financials: {
      monthlyRentRwf: rent,
      paymentDueDay: dueDay,
      advanceMonths: 1,
      totalAdvanceRwf: rent,
      securityDepositRwf: deposit,
      totalInitialAmountRwf: rent + deposit,
      currency: "RWF",
    },
    utilities:
      input.terms.includesWater || input.terms.includesElectricity
        ? {
            arrangement: "landlord_included",
            includesWater: input.terms.includesWater,
            includesElectricity: input.terms.includesElectricity,
          }
        : undefined,
    tenancyStartDate: input.terms.startDate,
    tenancyEndDate: endDate ?? undefined,
    tenancyDurationMonths: durationMonths,
    commencementType: "fixed_date",
    language: input.language,
    status: "Draft",
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    articles: [],
  };

  const rawArticles =
    input.customArticles ??
    generateConditionalStandardArticles(input.language, agreementDraft);
  const variables = buildAgreementVariableValues(agreementDraft);

  const articles: RenderedAgreementArticle[] = rawArticles.map((article) => {
    const rendered = interpolateArticleContent(article.content, variables);
    const unresolvedTokens = findUnresolvedPlaceholders(rendered).map((p) => p.token);
    // Never expose raw {{VARIABLE}} tokens to non-technical landlords
    const safeContent = rendered.replace(/\{\{[A-Z0-9_]+\}\}/g, "").replace(/\s{2,}/g, " ").trim();
    return {
      id: article.id,
      number: article.number,
      title: article.title,
      content: safeContent,
      unresolvedTokens,
    };
  });

  return {
    articles,
    rawArticles,
    hasSecurityDepositClause: deposit > 0,
    isOpenEnded: !endDate,
  };
}
