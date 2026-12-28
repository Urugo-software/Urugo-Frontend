export const REPORT_CATEGORIES = [
  "MISLEADING_INFORMATION",
  "DUPLICATE_LISTING",
  "FRAUD_SCAM",
  "INAPPROPRIATE_CONTENT",
  "UNAVAILABLE_PROPERTY",
] as const;

export type PublicPropertyReportCategory = (typeof REPORT_CATEGORIES)[number];

export const REPORT_DESCRIPTION_MIN = 10;
export const REPORT_DESCRIPTION_MAX = 2000;

export const ALLOWED_REPORT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

const ALLOWED_MIME_SET = new Set<string>(ALLOWED_REPORT_MIME_TYPES);

export interface ReportUploadLimits {
  maxFiles: number;
  maxBytes: number;
  maxMb: number;
}

export function getReportUploadLimits(isAuthenticated: boolean): ReportUploadLimits {
  return isAuthenticated
    ? { maxFiles: 5, maxBytes: 5 * 1024 * 1024, maxMb: 5 }
    : { maxFiles: 3, maxBytes: 3 * 1024 * 1024, maxMb: 3 };
}

export function validateReportCategory(category: string): category is PublicPropertyReportCategory {
  return (REPORT_CATEGORIES as readonly string[]).includes(category);
}

export function validateReportDescription(
  description: string,
): "required" | "tooShort" | "tooLong" | null {
  const trimmed = description.trim();
  if (!trimmed) return "required";
  if (trimmed.length < REPORT_DESCRIPTION_MIN) return "tooShort";
  if (trimmed.length > REPORT_DESCRIPTION_MAX) return "tooLong";
  return null;
}

export function validateReportFileSelection(
  existingFiles: readonly { name: string; type: string; size: number }[],
  newFiles: readonly { name: string; type: string; size: number }[],
  isAuthenticated: boolean,
): "tooManyFiles" | "invalidFileType" | "fileTooLarge" | null {
  const limits = getReportUploadLimits(isAuthenticated);
  if (existingFiles.length + newFiles.length > limits.maxFiles) {
    return "tooManyFiles";
  }
  for (const file of newFiles) {
    if (!ALLOWED_MIME_SET.has(file.type)) return "invalidFileType";
    if (file.size <= 0 || file.size > limits.maxBytes) return "fileTooLarge";
  }
  return null;
}

export function resolveReportTargetIds(property: {
  id: string;
  propertyId?: string;
  listingType?: "STANDALONE_PROPERTY" | "SIMILAR_BUILDING" | "UNIT";
  unitId?: string | null;
}): { propertyId: string; unitId?: string } {
  if (property.listingType === "UNIT" && property.unitId) {
    return {
      propertyId: property.propertyId ?? property.id,
      unitId: property.unitId,
    };
  }
  return { propertyId: property.propertyId ?? property.id };
}

export function buildPropertyReportFormData(input: {
  category: PublicPropertyReportCategory;
  description: string;
  unitId?: string;
  files?: readonly File[];
}): FormData {
  const formData = new FormData();
  formData.append("category", input.category);
  formData.append("description", input.description.trim());
  if (input.unitId) {
    formData.append("unitId", input.unitId);
  }
  for (const file of input.files ?? []) {
    formData.append("files", file);
  }
  return formData;
}

export type ReportErrorKey =
  | "errorInvalid"
  | "errorNotFound"
  | "errorDuplicate"
  | "errorRateLimit"
  | "errorNetwork";

export function mapPropertyReportErrorKey(statusCode: number | undefined): ReportErrorKey {
  switch (statusCode) {
    case 400:
      return "errorInvalid";
    case 404:
      return "errorNotFound";
    case 409:
      return "errorDuplicate";
    case 429:
      return "errorRateLimit";
    default:
      return "errorNetwork";
  }
}
