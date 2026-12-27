import type {
  ApiPropertyModerationStatus,
  ApiPropertyReportCategory,
  ApiPropertyReportStatus,
} from "@/lib/api/admin-moderation.api";

export const REPORT_STATUS_OPTIONS: Array<{ value: ApiPropertyReportStatus; label: string }> = [
  { value: "OPEN", label: "Open" },
  { value: "UNDER_REVIEW", label: "Under Review" },
  { value: "ESCALATED", label: "Escalated" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "DISMISSED", label: "Dismissed" },
];

export const REPORT_CATEGORY_OPTIONS: Array<{ value: ApiPropertyReportCategory; label: string }> = [
  { value: "MISLEADING_INFORMATION", label: "Misleading Information" },
  { value: "DUPLICATE_LISTING", label: "Duplicate Listing" },
  { value: "FRAUD_SCAM", label: "Fraud / Scam" },
  { value: "INAPPROPRIATE_CONTENT", label: "Inappropriate Content" },
  { value: "UNAVAILABLE_PROPERTY", label: "Unavailable Property" },
];

export const REPORT_STATUS_LABELS: Record<ApiPropertyReportStatus, string> = {
  OPEN: "Open",
  UNDER_REVIEW: "Under Review",
  ESCALATED: "Escalated",
  RESOLVED: "Resolved",
  DISMISSED: "Dismissed",
};

export const REPORT_CATEGORY_LABELS: Record<ApiPropertyReportCategory, string> = {
  MISLEADING_INFORMATION: "Misleading Information",
  DUPLICATE_LISTING: "Duplicate Listing",
  FRAUD_SCAM: "Fraud / Scam",
  INAPPROPRIATE_CONTENT: "Inappropriate Content",
  UNAVAILABLE_PROPERTY: "Unavailable Property",
};

export const MODERATION_STATUS_LABELS: Record<ApiPropertyModerationStatus, string> = {
  ACTIVE: "Published",
  PAUSED: "Paused",
  REMOVED: "Removed",
};

export function formatModerationActionLabel(action: string): string {
  return action
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatModerationDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatModerationDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function deriveLandlordAccountStatus(landlord: {
  isActive: boolean;
  banned: boolean | null;
}): "Active" | "Suspended" {
  if (landlord.banned || !landlord.isActive) return "Suspended";
  return "Active";
}

export function mapEvidenceUrl(url: string, index: number): {
  id: string;
  url: string;
  label: string;
  fileType: "image" | "document";
} {
  const isPdf = /\.pdf($|\?)/i.test(url);
  return {
    id: `ev-${index}`,
    url,
    label: isPdf ? `Evidence document ${index + 1}` : `Evidence image ${index + 1}`,
    fileType: isPdf ? "document" : "image",
  };
}
