import type { PublicAgreementReviewDto } from "@/lib/api/lease-agreements.api";
import type { Agreement } from "@/types/agreement.types";

export interface ParsedAgreementReviewFragment {
  agreementId: string;
  token: string;
}

const TOKEN_FORMAT_RE = /^[A-Za-z0-9_-]{43}$/;

/**
 * Extracts agreementId and opaque token strictly from the URL fragment (#...).
 * Returns null if either field is missing or malformed.
 */
export function parseAgreementReviewFragment(
  rawHash: string,
): ParsedAgreementReviewFragment | null {
  const hash = rawHash.startsWith("#") ? rawHash.slice(1) : rawHash;
  if (!hash) return null;
  const params = new URLSearchParams(hash);
  const agreementId = params.get("agreementId")?.trim() ?? "";
  const token = params.get("token")?.trim() ?? "";
  if (!agreementId || !TOKEN_FORMAT_RE.test(token)) return null;
  return { agreementId, token };
}

/**
 * Adapts the redacted public review DTO into the Agreement shape expected by
 * the existing AgreementDocumentView component without inventing contractual values.
 */
export function mapPublicReviewDtoToAgreement(
  dto: PublicAgreementReviewDto,
): Agreement {
  const mappedStatus =
    dto.status === "CONFIRMED_BY_BOTH"
      ? "Signed"
      : dto.status === "CHANGES_REQUESTED"
        ? "Changes Requested"
        : "Sent";

  return {
    id: dto.referenceNumber,
    referenceNumber: dto.referenceNumber,
    landlord: {
      name: dto.landlordName,
      phone: "",
      nationalId: "",
      email: "",
    },
    renter: {
      name: dto.renterLegalName,
      phone: "",
      nationalId: "",
      email: "",
    },
    property: {
      id: dto.referenceNumber,
      name: dto.property.title,
      unitNumber: dto.property.unitDisplayName || dto.property.title,
      address: `${dto.property.address}, ${dto.property.city}`,
      district: dto.property.district,
      propertyType: dto.property.propertyType,
    },
    financials: {
      monthlyRentRwf: dto.terms.monthlyRentRwf,
      paymentDueDay: dto.terms.paymentDueDay ?? 1,
      advanceMonths: dto.terms.initialPaymentMonths ?? 1,
      totalAdvanceRwf: dto.terms.initialPaymentRwf,
      securityDepositRwf: dto.terms.securityDepositRwf,
      totalInitialAmountRwf: dto.terms.initialPaymentRwf + dto.terms.securityDepositRwf,
      currency: "RWF",
    },
    utilities:
      dto.terms.includesWater || dto.terms.includesElectricity
        ? {
            arrangement: "landlord_included",
            includesWater: dto.terms.includesWater,
            includesElectricity: dto.terms.includesElectricity,
          }
        : undefined,
    tenancyStartDate: dto.terms.startDateIso.slice(0, 10),
    tenancyEndDate: dto.terms.endDateIso ? dto.terms.endDateIso.slice(0, 10) : undefined,
    commencementType: "fixed_date",
    language: dto.language,
    status: mappedStatus,
    version: 1,
    createdAt: dto.landlordConfirmedAt ?? dto.terms.startDateIso,
    updatedAt: dto.landlordConfirmedAt ?? dto.terms.startDateIso,
    articles: dto.articles,
  };
}
