import api, { AxiosErrorHandler } from "@/lib/axios";
import type {
  Agreement,
  AgreementArticle,
  AgreementLanguage,
  AgreementStatus,
} from "@/types/agreement.types";

export type BackendLeaseAgreementStatus =
  | "DRAFT"
  | "SENT_FOR_REVIEW"
  | "CHANGES_REQUESTED"
  | "APPROVED"
  | "CONFIRMED_BY_BOTH";

export interface PublicAgreementReviewDto {
  referenceNumber: string;
  language: AgreementLanguage;
  status: "SENT_FOR_REVIEW" | "CHANGES_REQUESTED" | "CONFIRMED_BY_BOTH";
  landlordConfirmed: boolean;
  landlordConfirmedAt: string | null;
  renterLegalName: string;
  landlordName: string;
  property: {
    title: string;
    address: string;
    city: string;
    district: string;
    propertyType: string;
    unitDisplayName: string | null;
  };
  terms: {
    startDateIso: string;
    endDateIso: string | null;
    billingStartDate: string | null;
    billingEndDate: string | null;
    monthlyRentRwf: number;
    moveInPeriodAmountRwf?: number | null;
    initialPaymentRwf: number;
    initialPaymentMonths: number | null;
    securityDepositRwf: number;
    paymentFrequency: string;
    paymentDueDay: number | null;
    allowInstallments: boolean;
    earlyTerminationRentPolicy: string;
    prepaidRentTerminationPolicy: string;
    currency: "RWF";
    includesWater: boolean;
    includesElectricity: boolean;
  };
  articles: AgreementArticle[];
  confirmationMethod: "DEMO_TYPED_CONSENT";
}

export interface LeaseAgreementDto {
  id: string;
  leaseId: string;
  landlordId: string;
  renterId: string;
  templateId: string | null;
  referenceNumber: string;
  language: AgreementLanguage;
  status: BackendLeaseAgreementStatus;
  version: number;
  currentVersionId?: string | null;
  isCurrentVersionLegacy?: boolean;
  confirmations?: Array<{
    party: "LANDLORD" | "RENTER";
    versionId: string;
    confirmedLegalName: string;
    consentAcceptedAt: string;
  }>;
  articles: AgreementArticle[];
  sentForReviewAt: string | null;
  renterReviewedAt: string | null;
  renterReviewNote: string | null;
  createdAt: string;
  updatedAt: string;
  landlord: { id: string; name: string; email: string; phoneNumber: string | null };
  renter: { id: string; name: string; email: string; phoneNumber: string | null };
  lease: {
    id: string;
    startDate: string;
    endDate: string | null;
    monthlyRent: number;
    securityDeposit: number;
    paymentFrequency: string;
    paymentDueDay: number | null;
    includesWater: boolean;
    includesElectricity: boolean;
    status: string;
    property: {
      id: string;
      title: string;
      address: string;
      city: string;
      district: string;
      property_type: string;
    };
    unit: { id: string; displayName: string | null } | null;
  };
}

interface DataEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

function mapStatus(status: BackendLeaseAgreementStatus, leaseStatus?: string): AgreementStatus {
  if (leaseStatus === "INACTIVE" || leaseStatus === "TERMINATED") return "Cancelled";
  if (leaseStatus === "EXPIRED") return "Expired";
  switch (status) {
    case "SENT_FOR_REVIEW":
      return "Sent";
    case "CHANGES_REQUESTED":
      return "Changes Requested";
    case "CONFIRMED_BY_BOTH":
      return "Signed";
    case "APPROVED":
      return "Ready for Review";
    default:
      return "Draft";
  }
}

export function mapLeaseAgreementDtoToAgreement(dto: LeaseAgreementDto): Agreement {
  const startDate = dto.lease.startDate.slice(0, 10);
  const endDate = dto.lease.endDate ? dto.lease.endDate.slice(0, 10) : undefined;
  const currentConfirmations =
    dto.currentVersionId && !dto.isCurrentVersionLegacy
      ? (dto.confirmations ?? []).filter((c) => c.versionId === dto.currentVersionId)
      : [];
  const landlordConf = currentConfirmations.find((c) => c.party === "LANDLORD");
  const renterConf = currentConfirmations.find((c) => c.party === "RENTER");
  return {
    id: dto.id,
    referenceNumber: dto.referenceNumber,
    landlord: {
      name: dto.landlord.name,
      phone: dto.landlord.phoneNumber ?? "",
      nationalId: "",
      email: dto.landlord.email,
    },
    renter: {
      name: dto.renter.name,
      phone: dto.renter.phoneNumber ?? "",
      nationalId: "",
      email: dto.renter.email,
    },
    property: {
      id: dto.lease.property.id,
      name: dto.lease.property.title,
      unitNumber: dto.lease.unit?.displayName || dto.lease.property.title,
      address: `${dto.lease.property.address}, ${dto.lease.property.city}`,
      district: dto.lease.property.district,
      propertyType: dto.lease.property.property_type,
    },
    financials: {
      monthlyRentRwf: dto.lease.monthlyRent,
      paymentDueDay: dto.lease.paymentDueDay ?? 1,
      advanceMonths: 1,
      totalAdvanceRwf: dto.lease.monthlyRent,
      securityDepositRwf: dto.lease.securityDeposit,
      totalInitialAmountRwf: dto.lease.monthlyRent + dto.lease.securityDeposit,
      currency: "RWF",
    },
    utilities:
      dto.lease.includesWater || dto.lease.includesElectricity
        ? {
            arrangement: "landlord_included",
            includesWater: dto.lease.includesWater,
            includesElectricity: dto.lease.includesElectricity,
          }
        : undefined,
    tenancyStartDate: startDate,
    tenancyEndDate: endDate,
    commencementType: "fixed_date",
    language: dto.language,
    status: mapStatus(dto.status, dto.lease.status),
    version: dto.version,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    articles: dto.articles,
    ...(landlordConf
      ? {
          landlordSignature: {
            signedBy: landlordConf.confirmedLegalName,
            signedAt: landlordConf.consentAcceptedAt,
            signatureType: "Electronic" as const,
          },
        }
      : {}),
    ...(renterConf
      ? {
          renterSignature: {
            signedBy: renterConf.confirmedLegalName,
            signedAt: renterConf.consentAcceptedAt,
            signatureType: "Electronic" as const,
          },
        }
      : {}),
    changeRequests:
      dto.status === "CHANGES_REQUESTED" && dto.renterReviewNote
        ? [
            {
              id: `cr-${dto.id}`,
              articleId: dto.articles[0]?.id ?? "general",
              articleNumber: 1,
              articleTitle: "Renter Review Feedback",
              requestedChange: dto.renterReviewNote,
              reason: dto.renterReviewNote,
              status: "Pending",
              createdAt: dto.renterReviewedAt ?? dto.updatedAt,
            },
          ]
        : undefined,
  };
}

export async function listLandlordLeaseAgreements(params?: {
  status?: BackendLeaseAgreementStatus;
  search?: string;
}): Promise<LeaseAgreementDto[]> {
  try {
    const res = await api.get<DataEnvelope<{ agreements: LeaseAgreementDto[] }>>(
      "/api/landlord/agreements",
      { params },
    );
    return res.data.data.agreements;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function getLandlordLeaseAgreement(id: string): Promise<LeaseAgreementDto> {
  try {
    const res = await api.get<DataEnvelope<LeaseAgreementDto>>(
      `/api/landlord/agreements/${encodeURIComponent(id)}`,
    );
    return res.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function updateLandlordLeaseAgreement(
  id: string,
  payload: { language?: AgreementLanguage; articles?: AgreementArticle[] },
): Promise<LeaseAgreementDto> {
  try {
    const res = await api.patch<DataEnvelope<LeaseAgreementDto>>(
      `/api/landlord/agreements/${encodeURIComponent(id)}`,
      payload,
    );
    return res.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function sendLandlordLeaseAgreementForReview(id: string): Promise<LeaseAgreementDto> {
  try {
    const res = await api.post<DataEnvelope<LeaseAgreementDto>>(
      `/api/landlord/agreements/${encodeURIComponent(id)}/send-for-review`,
    );
    return res.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function listRenterLeaseAgreements(): Promise<LeaseAgreementDto[]> {
  try {
    const res = await api.get<DataEnvelope<{ agreements: LeaseAgreementDto[] }>>(
      "/api/renter/agreements",
    );
    return res.data.data.agreements;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function getRenterLeaseAgreement(id: string): Promise<LeaseAgreementDto> {
  try {
    const res = await api.get<DataEnvelope<LeaseAgreementDto>>(
      `/api/renter/agreements/${encodeURIComponent(id)}`,
    );
    return res.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function submitRenterAgreementReview(
  id: string,
  payload: { decision: "APPROVE" | "REQUEST_CHANGES"; note?: string },
): Promise<LeaseAgreementDto> {
  try {
    const res = await api.post<DataEnvelope<LeaseAgreementDto>>(
      `/api/renter/agreements/${encodeURIComponent(id)}/review`,
      payload,
    );
    return res.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function confirmAndSendLandlordLeaseAgreement(
  id: string,
): Promise<{ referenceNumber: string; status: BackendLeaseAgreementStatus; expiresAt: string }> {
  try {
    const res = await api.post<
      DataEnvelope<{ referenceNumber: string; status: BackendLeaseAgreementStatus; expiresAt: string }>
    >(`/api/landlord/agreements/${encodeURIComponent(id)}/confirm-and-send`, {
      consentAccepted: true,
    });
    return res.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function resendLandlordAgreementInvitation(
  id: string,
): Promise<{ referenceNumber: string; expiresAt: string }> {
  try {
    const res = await api.post<DataEnvelope<{ referenceNumber: string; expiresAt: string }>>(
      `/api/landlord/agreements/${encodeURIComponent(id)}/resend-invitation`,
    );
    return res.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function getPublicAgreementReview(
  agreementId: string,
  token: string,
): Promise<PublicAgreementReviewDto> {
  try {
    const res = await api.get<DataEnvelope<PublicAgreementReviewDto>>(
      `/api/agreements/review/${encodeURIComponent(agreementId)}`,
      { headers: { "x-agreement-review-token": token } },
    );
    return res.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function respondPublicAgreementReview(
  agreementId: string,
  token: string,
  payload:
    | { decision: "CONFIRM"; consentAccepted: true }
    | { decision: "REQUEST_CHANGES"; note: string },
): Promise<{ status: "CONFIRMED_BY_BOTH" | "CHANGES_REQUESTED"; referenceNumber: string }> {
  try {
    const res = await api.post<
      DataEnvelope<{ status: "CONFIRMED_BY_BOTH" | "CHANGES_REQUESTED"; referenceNumber: string }>
    >(
      `/api/agreements/review/${encodeURIComponent(agreementId)}/respond`,
      payload,
      { headers: { "x-agreement-review-token": token } },
    );
    return res.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}
