export type LandlordClarificationStatus = "PENDING" | "SUBMITTED" | "REVIEWED" | "EXPIRED";
export type LandlordModerationStatus = "ACTIVE" | "PAUSED" | "REMOVED";

export const CLARIFICATION_RESPONSE_MIN = 10;
export const CLARIFICATION_RESPONSE_MAX = 2000;
export const CLARIFICATION_MAX_FILES = 5;
export const CLARIFICATION_MAX_BYTES = 5 * 1024 * 1024;
export const CLARIFICATION_ALLOWED_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

const ALLOWED_MIME_SET = new Set<string>(CLARIFICATION_ALLOWED_MIMES);

export function isClarificationPastDue(dueAt: string, nowMs = Date.now()): boolean {
  const dueMs = new Date(dueAt).getTime();
  return Number.isNaN(dueMs) ? false : nowMs >= dueMs;
}

export function getEffectiveClarificationStatus(
  status: LandlordClarificationStatus,
  dueAt: string,
  nowMs = Date.now(),
): LandlordClarificationStatus {
  if (status === "PENDING" && isClarificationPastDue(dueAt, nowMs)) {
    return "EXPIRED";
  }
  return status;
}

export function canRespondToClarification(
  status: LandlordClarificationStatus,
  dueAt: string,
  nowMs = Date.now(),
): boolean {
  return status === "PENDING" && !isClarificationPastDue(dueAt, nowMs);
}

export function countPendingClarifications(
  items: readonly { status: LandlordClarificationStatus; dueAt: string }[],
  nowMs = Date.now(),
): number {
  return items.filter((item) => canRespondToClarification(item.status, item.dueAt, nowMs)).length;
}

export function validateClarificationResponse(
  response: string,
): "required" | "tooShort" | "tooLong" | null {
  const trimmed = response.trim();
  if (!trimmed) return "required";
  if (trimmed.length < CLARIFICATION_RESPONSE_MIN) return "tooShort";
  if (trimmed.length > CLARIFICATION_RESPONSE_MAX) return "tooLong";
  return null;
}

export function validateClarificationFiles(
  existingFiles: readonly { type: string; size: number }[],
  newFiles: readonly { type: string; size: number }[],
): "tooManyFiles" | "invalidFileType" | "fileTooLarge" | null {
  if (existingFiles.length + newFiles.length > CLARIFICATION_MAX_FILES) {
    return "tooManyFiles";
  }
  for (const file of newFiles) {
    if (!ALLOWED_MIME_SET.has(file.type)) return "invalidFileType";
    if (file.size <= 0 || file.size > CLARIFICATION_MAX_BYTES) return "fileTooLarge";
  }
  return null;
}

export function buildClarificationFormData(input: {
  response: string;
  files?: readonly File[];
}): FormData {
  const formData = new FormData();
  formData.append("response", input.response.trim());
  for (const file of input.files ?? []) {
    formData.append("files", file);
  }
  return formData;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatClarificationDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export type ClarificationErrorKey =
  | "errorInvalid"
  | "errorUnauthorized"
  | "errorNotFound"
  | "errorConflict"
  | "errorNetwork";

export function mapClarificationErrorKey(statusCode: number | undefined): ClarificationErrorKey {
  switch (statusCode) {
    case 400:
      return "errorInvalid";
    case 401:
    case 403:
      return "errorUnauthorized";
    case 404:
      return "errorNotFound";
    case 409:
      return "errorConflict";
    default:
      return "errorNetwork";
  }
}

export function isClarificationStatusTone(
  status: LandlordClarificationStatus,
): "warning" | "info" | "success" | "neutral" {
  switch (status) {
    case "PENDING":
      return "warning";
    case "SUBMITTED":
      return "info";
    case "REVIEWED":
      return "success";
    case "EXPIRED":
      return "neutral";
  }
}
