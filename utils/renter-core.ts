import type { LeaseAgreementDto } from "@/api/lease-agreements.api";
import type { RenterDebtReportDto } from "@/api/renter-history.api";
import type {
  RenterLeasePropertyDto,
  RenterProfileDto,
} from "@/lib/api/renter.api";

export const RENTER_PASSWORD_POLICY_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

export type RenterPasswordValidationError =
  | "currentRequired"
  | "newMin"
  | "newRequirements"
  | "confirmMismatch";

export function validateRenterPasswordChange(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): { valid: true } | { valid: false; error: RenterPasswordValidationError } {
  if (!input.currentPassword) {
    return { valid: false, error: "currentRequired" };
  }
  if (input.newPassword.length < 8) {
    return { valid: false, error: "newMin" };
  }
  if (!RENTER_PASSWORD_POLICY_REGEX.test(input.newPassword)) {
    return { valid: false, error: "newRequirements" };
  }
  if (input.confirmPassword !== input.newPassword) {
    return { valid: false, error: "confirmMismatch" };
  }
  return { valid: true };
}

function joinUniqueParts(parts: ReadonlyArray<string | null | undefined>): string {
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const part of parts) {
    const trimmed = part?.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    cleaned.push(trimmed);
  }
  return cleaned.join(", ");
}

export function formatRenterProfileAddress(
  profile: Pick<
    RenterProfileDto,
    "address" | "cell" | "sector" | "district" | "city" | "province" | "country"
  >,
): string {
  return joinUniqueParts([
    profile.address,
    profile.cell,
    profile.sector,
    profile.district,
    profile.city,
    profile.province,
    profile.country,
  ]);
}

export function formatLeasePropertyAddress(
  property: Pick<
    RenterLeasePropertyDto,
    "address" | "sector" | "district" | "city" | "province"
  >,
): string {
  return joinUniqueParts([
    property.address,
    property.sector,
    property.district,
    property.city,
    property.province,
  ]);
}

export function selectPrimaryRenterLease<
  T extends { id: string; status: string; isActive?: boolean },
>(leases: readonly T[], preferredId?: string | null): T | null {
  if (leases.length === 0) return null;
  if (preferredId) {
    const exact = leases.find((lease) => lease.id === preferredId);
    if (exact) return exact;
  }
  return (
    leases.find(
      (lease) =>
        lease.isActive ||
        lease.status === "ACTIVE" ||
        lease.status === "GRACE_PERIOD",
    ) ?? leases[0]
  );
}

export function countActionableRenterDebtReports(
  reports: readonly Pick<RenterDebtReportDto, "policy">[],
): number {
  return reports.filter(
    (report) =>
      report.policy.isRestricting || report.policy.disputeSuspended,
  ).length;
}

export function mapBackendLeaseStatusToLabel(status: string): string {
  switch (status.trim().toUpperCase()) {
    case "ACTIVE":
      return "Active";
    case "GRACE_PERIOD":
      return "Grace Period";
    case "PAUSED":
      return "Paused";
    case "TERMINATED":
      return "Terminated";
    case "EXPIRED":
      return "Expired";
    case "INACTIVE":
      return "Inactive";
    case "PENDING":
      return "Pending";
    default:
      return status;
  }
}

export function buildAgreementTextSummary(
  agreement: LeaseAgreementDto,
  monthlyRentFormatted: string,
  depositFormatted: string,
): string {
  const unitSuffix = agreement.lease.unit?.displayName
    ? ` (${agreement.lease.unit.displayName})`
    : "";
  const address = joinUniqueParts([
    agreement.lease.property.address,
    agreement.lease.property.district,
    agreement.lease.property.city,
  ]);

  return [
    `URUGO RESIDENTIAL LEASE AGREEMENT — ${agreement.referenceNumber}`,
    `Version: v${agreement.version}`,
    `Status: ${agreement.status}`,
    `Property: ${agreement.lease.property.title}${unitSuffix}`,
    `Address: ${address}`,
    `Landlord: ${agreement.landlord.name}${agreement.landlord.phoneNumber ? ` (${agreement.landlord.phoneNumber})` : ""} — ${agreement.landlord.email}`,
    `Renter: ${agreement.renter.name}${agreement.renter.phoneNumber ? ` (${agreement.renter.phoneNumber})` : ""} — ${agreement.renter.email}`,
    `Monthly Rent: ${monthlyRentFormatted}`,
    `Security Deposit: ${depositFormatted}`,
    "",
    ...agreement.articles.map(
      (article) =>
        `Article ${article.number}: ${article.title}\n${article.content}\n`,
    ),
  ].join("\n");
}
