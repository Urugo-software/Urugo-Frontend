const FREQUENCY_MONTHS: Record<string, number> = {
  MONTHLY: 1,
  QUARTERLY: 3,
  SEMI_ANNUALLY: 6,
  ANNUALLY: 12,
};

export function computeBillingPeriodAmount(
  monthlyRent: number | null | undefined,
  frequency: string | null | undefined,
): { months: number; amount: number } | null {
  if (typeof monthlyRent !== "number" || monthlyRent <= 0 || !frequency) return null;
  const months = FREQUENCY_MONTHS[frequency.toUpperCase()];
  if (!months) return null;
  return { months, amount: monthlyRent * months };
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
}

export interface LeaseVariableContext {
  landlordName?: string | null;
  landlordPhone?: string | null;
  landlordEmail?: string | null;
  renterName?: string | null;
  renterPhone?: string | null;
  renterEmail?: string | null;
  propertyName?: string | null;
  propertyAddress?: string | null;
  unitNumber?: string | null;
  monthlyRent?: number | null;
  securityDeposit?: number | null;
  paymentDueDay?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  includesWater?: boolean | null;
  includesElectricity?: boolean | null;
  earlyTerminationRentPolicy?: string | null;
}

export interface AgreementSnapshotData {
  schemaVersion?: number;
  isLegacyBackfill?: boolean;
  referenceNumber?: string;
  version?: number;
  language?: string;
  parties?: {
    landlord?: { name?: string | null; email?: string | null; phone?: string | null };
    renter?: { name?: string | null; email?: string | null; phone?: string | null };
  };
  property?: {
    id?: string;
    title?: string | null;
    address?: string | null;
    city?: string | null;
    district?: string | null;
    propertyType?: string | null;
    unitDisplayName?: string | null;
  };
  terms?: {
    startDateIso?: string | null;
    endDateIso?: string | null;
    monthlyRentRwf?: number | null;
    securityDepositRwf?: number | null;
    paymentFrequency?: string | null;
    paymentDueDay?: number | null;
    earlyTerminationRentPolicy?: string | null;
    includesWater?: boolean | null;
    includesElectricity?: boolean | null;
  };
  articles?: Array<{ number?: number; title?: string; content?: string }>;
}

/**
 * Returns true only when the stored version contains a contemporaneous,
 * non-legacy-backfilled immutable snapshot suitable for historical display.
 */
export function isTrustworthySnapshot(
  version: { isLegacyBackfill?: boolean; snapshot?: unknown } | null | undefined,
): version is { isLegacyBackfill?: false; snapshot: AgreementSnapshotData } {
  if (!version || version.isLegacyBackfill === true) return false;
  const s = version.snapshot as AgreementSnapshotData | null | undefined;
  return Boolean(
    s &&
      typeof s === "object" &&
      s.isLegacyBackfill !== true &&
      s.parties?.landlord &&
      s.parties?.renter &&
      s.property &&
      s.terms &&
      Array.isArray(s.articles),
  );
}

/**
 * Builds interpolation context strictly from an immutable stored snapshot.
 * Never reads mutable live property, unit, lease, landlord, or renter rows.
 */
export function buildSnapshotVariableContext(snapshot: AgreementSnapshotData): LeaseVariableContext {
  const address = [snapshot.property?.address, snapshot.property?.district, snapshot.property?.city]
    .filter(Boolean)
    .join(", ");
  return {
    landlordName: snapshot.parties?.landlord?.name ?? null,
    landlordPhone: snapshot.parties?.landlord?.phone ?? null,
    landlordEmail: snapshot.parties?.landlord?.email ?? null,
    renterName: snapshot.parties?.renter?.name ?? null,
    renterPhone: snapshot.parties?.renter?.phone ?? null,
    renterEmail: snapshot.parties?.renter?.email ?? null,
    propertyName: snapshot.property?.title ?? null,
    propertyAddress: address || null,
    unitNumber: snapshot.property?.unitDisplayName ?? null,
    monthlyRent: snapshot.terms?.monthlyRentRwf ?? null,
    securityDeposit: snapshot.terms?.securityDepositRwf ?? null,
    paymentDueDay: snapshot.terms?.paymentDueDay ?? null,
    startDate: snapshot.terms?.startDateIso ?? null,
    endDate: snapshot.terms?.endDateIso ?? null,
    includesWater: snapshot.terms?.includesWater ?? null,
    includesElectricity: snapshot.terms?.includesElectricity ?? null,
    earlyTerminationRentPolicy: snapshot.terms?.earlyTerminationRentPolicy ?? null,
  };
}

const MISSING_LABELS: Record<string, string> = {
  LANDLORD_NAME: "Landlord name",
  LANDLORD_PHONE: "Landlord phone",
  LANDLORD_EMAIL: "Landlord email",
  LANDLORD_ID: "Landlord national ID",
  RENTER_NAME: "Renter name",
  RENTER_PHONE: "Renter phone",
  RENTER_EMAIL: "Renter email",
  RENTER_ID: "Renter national ID",
  PROPERTY_NAME: "Property name",
  PROPERTY_ADDRESS: "Property address",
  UNIT_NUMBER: "Unit number",
  MONTHLY_RENT: "Monthly rent",
  SECURITY_DEPOSIT: "Security deposit",
  PAYMENT_DUE_DAY: "Payment due day",
  PAYMENT_DUE_DAY_ORDINAL: "Payment due day",
  COMMENCEMENT_DATE: "Commencement date",
  TENANCY_END_DATE: "End date",
  UTILITY_ARRANGEMENT_CLAUSE: "Utility terms",
  TERMINATION_CLAUSE: "Termination terms",
};

export function interpolateAdminAgreementText(
  text: string,
  ctx: LeaseVariableContext,
): { rendered: string; missingTokens: string[] } {
  const formatRwf = (n?: number | null) =>
    typeof n === "number" ? `${n.toLocaleString("en-US")} RWF` : null;
  const formatDate = (d?: string | null) =>
    d ? new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : null;

  const map: Record<string, string | null> = {
    LANDLORD_NAME: ctx.landlordName ?? null,
    LANDLORD_PHONE: ctx.landlordPhone ?? null,
    LANDLORD_EMAIL: ctx.landlordEmail ?? null,
    RENTER_NAME: ctx.renterName ?? null,
    RENTER_PHONE: ctx.renterPhone ?? null,
    RENTER_EMAIL: ctx.renterEmail ?? null,
    PROPERTY_NAME: ctx.propertyName ?? null,
    PROPERTY_ADDRESS: ctx.propertyAddress ?? null,
    UNIT_NUMBER: ctx.unitNumber ?? null,
    MONTHLY_RENT: formatRwf(ctx.monthlyRent),
    SECURITY_DEPOSIT: formatRwf(ctx.securityDeposit),
    PAYMENT_DUE_DAY: ctx.paymentDueDay ? String(ctx.paymentDueDay) : null,
    PAYMENT_DUE_DAY_ORDINAL: ctx.paymentDueDay ? ordinal(ctx.paymentDueDay) : null,
    COMMENCEMENT_DATE: formatDate(ctx.startDate),
    TENANCY_END_DATE: ctx.endDate ? formatDate(ctx.endDate) : "Open-ended",
    UTILITY_ARRANGEMENT_CLAUSE:
      ctx.includesWater != null || ctx.includesElectricity != null
        ? `Water: ${ctx.includesWater ? "Included" : "Tenant responsibility"}; Electricity: ${ctx.includesElectricity ? "Included" : "Tenant responsibility"}.`
        : null,
    TERMINATION_CLAUSE: ctx.earlyTerminationRentPolicy
      ? `Early termination policy: ${ctx.earlyTerminationRentPolicy.replaceAll("_", " ")}.`
      : null,
  };

  const missing = new Set<string>();
  const rendered = text.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_match, token: string) => {
    const val = map[token];
    if (val && val.trim()) return val;
    missing.add(token);
    const label = MISSING_LABELS[token] ?? token.toLowerCase().replaceAll("_", " ");
    return `[Missing: ${label}]`;
  });

  return { rendered, missingTokens: [...missing] };
}

export function deriveAgreementConfirmationState(
  status: string,
  confirmations: ReadonlyArray<{ party: string; versionId?: string }>,
  currentVersionId?: string | null,
): { state: "DRAFT" | "SENT" | "AWAITING_CONFIRMATION" | "PARTIALLY_CONFIRMED" | "FULLY_CONFIRMED"; pendingParties: string[] } {
  const scoped = currentVersionId
    ? confirmations.filter((c) => !c.versionId || c.versionId === currentVersionId)
    : confirmations;
  const confirmedParties = new Set(scoped.map((c) => c.party.toUpperCase()));
  const pendingParties = ["LANDLORD", "RENTER"].filter((p) => !confirmedParties.has(p));
  const upper = status.toUpperCase();
  if (
    upper === "CONFIRMED_BY_BOTH" ||
    (confirmedParties.has("LANDLORD") && confirmedParties.has("RENTER"))
  ) {
    return { state: "FULLY_CONFIRMED", pendingParties: [] };
  }
  if (confirmedParties.size === 1) {
    return { state: "PARTIALLY_CONFIRMED", pendingParties };
  }
  if (upper === "DRAFT" || upper === "CHANGES_REQUESTED") return { state: "DRAFT", pendingParties };
  if (upper === "SENT" || upper === "SENT_FOR_REVIEW") return { state: "SENT", pendingParties };
  return { state: "AWAITING_CONFIRMATION", pendingParties };
}
