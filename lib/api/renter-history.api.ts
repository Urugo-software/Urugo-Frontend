import api, { AxiosErrorHandler } from "@/lib/axios";

export type DebtCalculationType = "FULL_MONTHS" | "PARTIAL_AMOUNT";

export type DebtReportStatus =
  | "ACTIVE"
  | "DISPUTED"
  | "SETTLED"
  | "WITHDRAWN"
  | "PENDING_RESPONSE"
  | "ACKNOWLEDGED"
  | "UNDER_REVIEW"
  | "VERIFIED"
  | "REJECTED"
  | "EXPIRED_UNVERIFIED";

export type EffectiveObligationState =
  | "ACTIVE"
  | "DISPUTED_SUSPENDED"
  | "ACTIVE_DISPUTE_EXPIRED"
  | "SETTLED"
  | "WITHDRAWN"
  | "CLOSED";

export interface DerivedObligationPolicyDto {
  effectiveState: EffectiveObligationState;
  isRestricting: boolean;
  isVisibleToOtherLandlords: boolean;
  disputeSuspended: boolean;
  disputeExpiredUnresolved: boolean;
  canDispute: boolean;
  disputeSuspensionEndsAt: string | null;
}

export interface DebtReportAuditLogDto {
  id: string;
  action: string;
  actorId: string | null;
  previousStatus: DebtReportStatus | null;
  newStatus: DebtReportStatus | null;
  reason: string | null;
  createdAt: string;
}

interface DebtReportBaseDto {
  id: string;
  landlordId: string;
  renterId: string;
  leaseId: string;
  calculationType: DebtCalculationType;
  monthlyRent: number | null;
  unpaidMonths: number | null;
  calculatedAmount: number | null;
  claimedAmount: number;
  adjustmentExplanation: string | null;
  periodStart: string;
  periodEnd: string;
  explanation: string;
  evidenceUrls: string[];
  status: DebtReportStatus;
  responseDeadline: string | null;
  notifiedAt: string | null;
  renterResponseAt: string | null;
  renterNotes: string | null;
  disputedAt: string | null;
  disputeExpiresAt: string | null;
  disputeReason: string | null;
  disputeEvidenceUrls: string[];
  settledAt: string | null;
  settlementNotes: string | null;
  withdrawnAt: string | null;
  withdrawalReason: string | null;
  createdAt: string;
  updatedAt: string;
  lease: {
    id: string;
    status?: string;
    unit?: {
      id: string;
      displayName: string | null;
    } | null;
    property: {
      id: string;
      title: string;
      propety_number: string;
    };
  };
  policy: DerivedObligationPolicyDto;
}

export interface LandlordDebtReportDto extends DebtReportBaseDto {
  renter: {
    id: string;
    name: string;
    email: string;
    phoneNumber?: string | null;
    image?: string | null;
  };
  auditLogs?: DebtReportAuditLogDto[];
}

export interface RenterDebtReportDto extends DebtReportBaseDto {
  landlord: {
    id: string;
    name: string;
    email: string;
  };
  auditLogs?: DebtReportAuditLogDto[];
}

export interface DebtReportListPageDto<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface DebtReportListParams {
  page?: number;
  pageSize?: number;
  status?: DebtReportStatus;
  renterId?: string;
  leaseId?: string;
  search?: string;
}

export interface CreateLandlordDebtReportPayload {
  renterId: string;
  leaseId: string;
  calculationType: DebtCalculationType;
  monthlyRent?: number;
  unpaidMonths?: number;
  claimedAmount?: number;
  adjustmentExplanation?: string;
  periodStart: string;
  periodEnd: string;
  explanation: string;
  evidenceUrls: string[];
}

export interface CorrectLandlordDebtReportPayload {
  monthlyRent?: number;
  unpaidMonths?: number;
  claimedAmount?: number;
  adjustmentExplanation?: string;
  periodStart?: string;
  periodEnd?: string;
  explanation?: string;
  evidenceUrls?: string[];
  correctionReason: string;
}

export interface DisputeRenterDebtReportPayload {
  disputeReason: string;
  disputeEvidenceUrls?: string[];
}

interface DataResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

interface ListResponse<T> {
  success: boolean;
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

async function unwrapData<T>(request: Promise<{ data: DataResponse<T> }>): Promise<T> {
  try {
    return (await request).data.data;
  } catch (error) {
    AxiosErrorHandler(error);
    throw error;
  }
}

async function unwrapList<T>(
  request: Promise<{ data: ListResponse<T> }>,
): Promise<DebtReportListPageDto<T>> {
  try {
    const res = (await request).data;
    return {
      items: res.items ?? [],
      page: res.page ?? 1,
      pageSize: res.pageSize ?? 10,
      totalItems: res.totalItems ?? 0,
      totalPages: res.totalPages ?? 1,
    };
  } catch (error) {
    AxiosErrorHandler(error);
    throw error;
  }
}

export const listLandlordDebtReports = (params: DebtReportListParams = {}) =>
  unwrapList<LandlordDebtReportDto>(
    api.get("/api/landlord/renter-history/reports", { params }),
  );

export const getLandlordDebtReport = (reportId: string) =>
  unwrapData<LandlordDebtReportDto>(
    api.get(`/api/landlord/renter-history/reports/${encodeURIComponent(reportId)}`),
  );

export const createLandlordDebtReport = (payload: CreateLandlordDebtReportPayload) =>
  unwrapData<LandlordDebtReportDto>(
    api.post("/api/landlord/renter-history/reports", payload),
  );

export const correctLandlordDebtReport = (
  reportId: string,
  payload: CorrectLandlordDebtReportPayload,
) =>
  unwrapData<LandlordDebtReportDto>(
    api.patch(
      `/api/landlord/renter-history/reports/${encodeURIComponent(reportId)}`,
      payload,
    ),
  );

export const withdrawLandlordDebtReport = (reportId: string, reason?: string) =>
  unwrapData<LandlordDebtReportDto>(
    api.post(
      `/api/landlord/renter-history/reports/${encodeURIComponent(reportId)}/withdraw`,
      { reason },
    ),
  );

export const settleLandlordDebtReport = (reportId: string, settlementNotes?: string) =>
  unwrapData<LandlordDebtReportDto>(
    api.post(
      `/api/landlord/renter-history/reports/${encodeURIComponent(reportId)}/settle`,
      { settlementNotes },
    ),
  );

export const listRenterDebtReports = (params: DebtReportListParams = {}) =>
  unwrapList<RenterDebtReportDto>(
    api.get("/api/renter/renter-history/reports", { params }),
  );

export const getRenterDebtReport = (reportId: string) =>
  unwrapData<RenterDebtReportDto>(
    api.get(`/api/renter/renter-history/reports/${encodeURIComponent(reportId)}`),
  );

export const disputeRenterDebtReport = (
  reportId: string,
  payload: DisputeRenterDebtReportPayload,
) =>
  unwrapData<RenterDebtReportDto>(
    api.post(
      `/api/renter/renter-history/reports/${encodeURIComponent(reportId)}/dispute`,
      payload,
    ),
  );

async function uploadEvidence(endpoint: string, files: File[]): Promise<string[]> {
  const formData = new FormData();
  for (const file of files) {
    formData.append("files", file);
  }
  const result = await unwrapData<{ urls: string[] }>(
    api.post(endpoint, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  );
  return result.urls;
}

export const uploadLandlordDebtEvidence = (files: File[]) =>
  uploadEvidence("/api/landlord/renter-history/evidence", files);

export const uploadRenterDebtEvidence = (files: File[]) =>
  uploadEvidence("/api/renter/renter-history/evidence", files);
