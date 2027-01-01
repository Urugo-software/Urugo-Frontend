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

export interface BilingualFaqValidationInput {
  isPublished: boolean;
  enQuestion: string;
  enAnswer: string;
  rwQuestion: string;
  rwAnswer: string;
}

export type BilingualFaqValidationResult =
  | {
      valid: true;
      en: { question: string; answer: string } | null;
      rw: { question: string; answer: string } | null;
    }
  | {
      valid: false;
      tab: "en" | "rw";
      errorKey:
        | "faqBothTranslationsRequired"
        | "faqEnTranslationRequired"
        | "faqRwTranslationRequired"
        | "faqDraftNeedsOneTranslation"
        | "faqPartialTranslation"
        | "faqQuestionMaxLength"
        | "faqAnswerMaxLength";
    };

export function validateBilingualFaqForm(
  input: BilingualFaqValidationInput,
): BilingualFaqValidationResult {
  const enQ = input.enQuestion.trim();
  const enA = input.enAnswer.trim();
  const rwQ = input.rwQuestion.trim();
  const rwA = input.rwAnswer.trim();

  if ((enQ && !enA) || (!enQ && enA)) {
    return { valid: false, tab: "en", errorKey: "faqPartialTranslation" };
  }
  if (enQ.length > PUBLIC_CONTENT_LIMITS.question) {
    return { valid: false, tab: "en", errorKey: "faqQuestionMaxLength" };
  }
  if (enA.length > PUBLIC_CONTENT_LIMITS.answer) {
    return { valid: false, tab: "en", errorKey: "faqAnswerMaxLength" };
  }

  if ((rwQ && !rwA) || (!rwQ && rwA)) {
    return { valid: false, tab: "rw", errorKey: "faqPartialTranslation" };
  }
  if (rwQ.length > PUBLIC_CONTENT_LIMITS.question) {
    return { valid: false, tab: "rw", errorKey: "faqQuestionMaxLength" };
  }
  if (rwA.length > PUBLIC_CONTENT_LIMITS.answer) {
    return { valid: false, tab: "rw", errorKey: "faqAnswerMaxLength" };
  }

  const hasEn = Boolean(enQ && enA);
  const hasRw = Boolean(rwQ && rwA);

  if (input.isPublished) {
    if (!hasEn && !hasRw) {
      return { valid: false, tab: "en", errorKey: "faqBothTranslationsRequired" };
    }
    if (!hasEn) {
      return { valid: false, tab: "en", errorKey: "faqEnTranslationRequired" };
    }
    if (!hasRw) {
      return { valid: false, tab: "rw", errorKey: "faqRwTranslationRequired" };
    }
  } else if (!hasEn && !hasRw) {
    return { valid: false, tab: "en", errorKey: "faqDraftNeedsOneTranslation" };
  }

  return {
    valid: true,
    en: hasEn ? { question: enQ, answer: enA } : null,
    rw: hasRw ? { question: rwQ, answer: rwA } : null,
  };
}
