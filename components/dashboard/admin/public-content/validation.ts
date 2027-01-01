export type PublicFaqAudienceValue =
  | "ALL"
  | "HOME_SEEKER"
  | "LANDLORD"
  | "RENTER";

export const PUBLIC_CONTENT_LIMITS = {
  title: 160,
  message: 500,
  ctaLabel: 60,
  ctaHref: 300,
  supportEmail: 200,
  question: 300,
  answer: 2000,
  minReasonLength: 5,
} as const;

const VALID_FAQ_AUDIENCES = new Set<PublicFaqAudienceValue>([
  "ALL",
  "HOME_SEEKER",
  "LANDLORD",
  "RENTER",
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9\s\-()]{7,24}$/;
const CONTROL_OR_BACKSLASH_RE = /[\u0000-\u001f\u007f\\]/;

export function normalizeFaqAudience(
  value: unknown,
): PublicFaqAudienceValue | null {
  if (
    typeof value === "string" &&
    VALID_FAQ_AUDIENCES.has(value as PublicFaqAudienceValue)
  ) {
    return value as PublicFaqAudienceValue;
  }
  return null;
}

export function validateAuditReason(raw: string): boolean {
  return raw.trim().length >= PUBLIC_CONTENT_LIMITS.minReasonLength;
}

/**
 * Mirrors backend validateSafeCtaHref:
 * allows empty string, safe relative paths (/... excluding //...), or https:// URLs without credentials.
 * Rejects control chars, backslashes, >300 chars, protocol-relative URLs, and unsafe schemes.
 */
export function validateSafeCtaHref(raw: string): boolean {
  const value = raw.trim();
  if (!value) return true;
  if (value.length > PUBLIC_CONTENT_LIMITS.ctaHref) return false;
  if (CONTROL_OR_BACKSLASH_RE.test(value)) return false;
  if (value.startsWith("//")) return false;
  if (value.startsWith("/")) return true;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password) return false;
    if (!parsed.hostname) return false;
    return true;
  } catch {
    return false;
  }
}

export function validateSupportPhone(raw: string): boolean {
  return PHONE_RE.test(raw.trim());
}

export function validateSupportEmail(raw: string): boolean {
  const value = raw.trim();
  return value.length <= PUBLIC_CONTENT_LIMITS.supportEmail && EMAIL_RE.test(value);
}

export function validateAnnouncementRequiredField(
  enabled: boolean,
  raw: string,
): boolean {
  return !enabled || raw.trim().length > 0;
}

export function shouldSyncFormFromServer(isDirty: boolean): boolean {
  return !isDirty;
}
