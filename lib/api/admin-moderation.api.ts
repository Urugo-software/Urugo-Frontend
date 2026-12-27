import api from "@/lib/axios";

export type ApiPropertyModerationStatus = "ACTIVE" | "PAUSED" | "REMOVED";

export type ApiPropertyReportCategory =
  | "MISLEADING_INFORMATION"
  | "DUPLICATE_LISTING"
  | "FRAUD_SCAM"
  | "INAPPROPRIATE_CONTENT"
  | "UNAVAILABLE_PROPERTY";

export type ApiPropertyReportStatus =
  | "OPEN"
  | "UNDER_REVIEW"
  | "ESCALATED"
  | "RESOLVED"
  | "DISMISSED";

export type ApiModerationDecisionAction =
  | "MARK_UNDER_REVIEW"
  | "ESCALATE"
  | "DISMISS"
  | "REQUEST_CLARIFICATION"
  | "PAUSE_LISTING"
  | "REMOVE_LISTING";

export type ApiPropertyReportAuditAction =
  | "REPORT_SUBMITTED"
  | "MARKED_UNDER_REVIEW"
  | "ESCALATED"
  | "DISMISSED"
  | "CLARIFICATION_REQUESTED"
  | "CLARIFICATION_SUBMITTED"
  | "CLARIFICATION_EXPIRED"
  | "CLARIFICATION_REVIEWED"
  | "PROPERTY_PAUSED"
  | "PROPERTY_REMOVED"
  | "PROPERTY_RESTORED";

export type ApiPropertyModerationEventAction =
  | "PAUSE_LISTING"
  | "REMOVE_LISTING"
  | "RESTORE_LISTING";

export type ApiClarificationStatus = "PENDING" | "SUBMITTED" | "REVIEWED" | "EXPIRED";

export interface AdminModerationReportSummaryDto {
  id: string;
  reportCode: string;
  propertyId: string;
  unitId: string | null;
  propertyTitle: string;
  propertyNumber: string;
  propertyLocation: string;
  propertyModerationStatus: ApiPropertyModerationStatus;
  landlordName: string;
  category: ApiPropertyReportCategory;
  status: ApiPropertyReportStatus;
  isPossibleDuplicate: boolean;
  reporterLabel: string;
  propertyReportsCount: number;
  resolutionAction: ApiPropertyReportAuditAction | null;
  createdAt: string;
}

export interface AdminModerationSummaryCountsDto {
  openCount: number;
  underReviewCount: number;
  escalatedCount: number;
  resolvedCount: number;
}

export interface AdminModerationPaginationDto {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminModerationReportListDto {
  items: AdminModerationReportSummaryDto[];
  summary: AdminModerationSummaryCountsDto;
  pagination: AdminModerationPaginationDto;
}

export interface AdminModerationReportDetailDto {
  id: string;
  reportCode: string;
  propertyId: string;
  unitId: string | null;
  reporterLabel: string;
  category: ApiPropertyReportCategory;
  description: string;
  evidenceUrls: string[];
  status: ApiPropertyReportStatus;
  isPossibleDuplicate: boolean;
  resolvedAt: string | null;
  resolutionAction: ApiPropertyReportAuditAction | null;
  createdAt: string;
  property: {
    id: string;
    title: string;
    propety_number: string;
    property_type: string;
    district: string;
    city: string;
    monthlyRent: number | null;
    status: string;
    isActive: boolean;
    deletedAt: string | null;
    moderationStatus: ApiPropertyModerationStatus;
    moderatedAt: string | null;
    moderationReason: string | null;
    property_photos: string[];
    landlord: {
      id: string;
      name: string;
      isActive: boolean;
      banned: boolean | null;
    };
  };
  clarifications: Array<{
    id: string;
    requestReason: string;
    dueAt: string;
    status: ApiClarificationStatus;
    landlordResponse: string | null;
    responseEvidenceUrls: string[];
    submittedAt: string | null;
    reviewedAt: string | null;
    createdAt: string;
  }>;
  audits: Array<{
    id: string;
    action: ApiPropertyReportAuditAction;
    previousStatus: ApiPropertyReportStatus | null;
    newStatus: ApiPropertyReportStatus | null;
    reason: string | null;
    createdAt: string;
    actor: { name: string } | null;
  }>;
  otherReports: Array<{
    id: string;
    reportCode: string;
    category: ApiPropertyReportCategory;
    status: ApiPropertyReportStatus;
    isPossibleDuplicate: boolean;
    reporterLabel: string;
    createdAt: string;
  }>;
  propertyModerationEvents: Array<{
    id: string;
    sourceReportId: string | null;
    action: ApiPropertyModerationEventAction;
    previousModerationStatus: ApiPropertyModerationStatus;
    newModerationStatus: ApiPropertyModerationStatus;
    reason: string;
    createdAt: string;
    actor: { name: string } | null;
  }>;
}

export interface ListModerationReportsParams {
  page?: number;
  limit?: number;
  status?: ApiPropertyReportStatus | "";
  category?: ApiPropertyReportCategory | "";
  propertyId?: string;
  search?: string;
}

export async function listModerationReports(
  params: ListModerationReportsParams = {},
): Promise<AdminModerationReportListDto> {
  const query: Record<string, string | number> = {};
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.status) query.status = params.status;
  if (params.category) query.category = params.category;
  if (params.propertyId) query.propertyId = params.propertyId;
  if (params.search?.trim()) query.search = params.search.trim();

  const res = await api.get<{ data: AdminModerationReportListDto }>(
    "/api/admin/moderation/reports",
    { params: query },
  );
  return res.data.data;
}

export async function getModerationReportDetail(
  reportId: string,
): Promise<AdminModerationReportDetailDto> {
  const res = await api.get<{ data: AdminModerationReportDetailDto }>(
    `/api/admin/moderation/reports/${encodeURIComponent(reportId)}`,
  );
  return res.data.data;
}

export async function submitModerationDecision(
  reportId: string,
  payload: { action: ApiModerationDecisionAction; reason: string },
): Promise<{ reportId: string; status: ApiPropertyReportStatus }> {
  const res = await api.post<{ data: { reportId: string; status: ApiPropertyReportStatus } }>(
    `/api/admin/moderation/reports/${encodeURIComponent(reportId)}/decisions`,
    payload,
  );
  return res.data.data;
}

export async function restoreModeratedProperty(
  propertyId: string,
  payload: { reason: string; sourceReportId?: string },
): Promise<void> {
  await api.post(
    `/api/admin/moderation/properties/${encodeURIComponent(propertyId)}/restore`,
    payload,
  );
}
