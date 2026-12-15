export type MobileMoneyNetwork = "MTN_MOMO" | "AIRTEL_MONEY";

export type PaymentDestinationStatus =
  | "PENDING_VERIFICATION"
  | "ACTIVE"
  | "INACTIVE"
  | "REVOKED";

export type DestinationVerificationLevel =
  | "UNVERIFIED"
  | "SMS_OTP_CONTROL_VERIFIED"
  | "PROVIDER_KYC_VERIFIED";

const RWANDA_LOCAL_REGEX = /^07[2389]\d{7}$/;
const RWANDA_INTL_NO_PLUS_REGEX = /^2507[2389]\d{7}$/;
const RWANDA_E164_REGEX = /^\+2507[2389]\d{7}$/;

export function normalizeRwandaMobileInput(raw: string): string | null {
  const cleaned = raw.trim().replace(/[\s()-]+/g, "");
  if (RWANDA_LOCAL_REGEX.test(cleaned)) {
    return `+250${cleaned.slice(1)}`;
  }
  if (RWANDA_INTL_NO_PLUS_REGEX.test(cleaned)) {
    return `+${cleaned}`;
  }
  if (RWANDA_E164_REGEX.test(cleaned)) {
    return cleaned;
  }
  return null;
}

export function validateDestinationPhoneInput(
  raw: string,
  network: MobileMoneyNetwork,
):
  | { valid: true; phoneE164: string }
  | { valid: false; errorKey: "invalidPhone" | "prefixMismatchMtn" | "prefixMismatchAirtel" } {
  const normalized = normalizeRwandaMobileInput(raw);
  if (!normalized) {
    return { valid: false, errorKey: "invalidPhone" };
  }
  const prefix = normalized.slice(4, 6);
  if (network === "MTN_MOMO" && prefix !== "78" && prefix !== "79") {
    return { valid: false, errorKey: "prefixMismatchMtn" };
  }
  if (network === "AIRTEL_MONEY" && prefix !== "72" && prefix !== "73") {
    return { valid: false, errorKey: "prefixMismatchAirtel" };
  }
  return { valid: true, phoneE164: normalized };
}

export function getResendCooldownSeconds(
  resendNotBeforeIso: string | null | undefined,
  nowMs: number = Date.now(),
): number {
  if (!resendNotBeforeIso) return 0;
  const target = Date.parse(resendNotBeforeIso);
  if (!Number.isFinite(target) || target <= nowMs) return 0;
  return Math.ceil((target - nowMs) / 1000);
}

export function isChallengeExpired(
  expiresAtIso: string | null | undefined,
  nowMs: number = Date.now(),
): boolean {
  if (!expiresAtIso) return false;
  const target = Date.parse(expiresAtIso);
  return Number.isFinite(target) && target <= nowMs;
}

export interface DestinationApiErrorDetails {
  status: number | null;
  code: string | null;
  message: string | null;
  retryAfterSeconds: number | null;
  remainingAttempts: number | null;
  expiresAt: string | null;
}

export function extractDestinationApiError(error: unknown): DestinationApiErrorDetails {
  const err = error as {
    status?: unknown;
    code?: unknown;
    message?: unknown;
    retryAfterSeconds?: unknown;
    remainingAttempts?: unknown;
    expiresAt?: unknown;
    response?: {
      status?: unknown;
      headers?: Record<string, string | undefined>;
      data?: {
        code?: unknown;
        message?: unknown;
        retryAfterSeconds?: unknown;
        remainingAttempts?: unknown;
        expiresAt?: unknown;
      };
    };
  };

  const data = err?.response?.data;
  const status =
    typeof err?.status === "number"
      ? err.status
      : typeof err?.response?.status === "number"
        ? err.response.status
        : null;

  const code =
    typeof err?.code === "string" && err.code.trim()
      ? err.code.trim()
      : typeof data?.code === "string" && data.code.trim()
        ? data.code.trim()
        : null;

  const rawTopMessage =
    typeof err?.message === "string" && err.message.trim() ? err.message.trim() : null;
  const rawBodyMessage =
    typeof data?.message === "string" && data.message.trim() ? data.message.trim() : null;
  // Prefer transformed UserFacingApiError message over raw Axios "Request failed with status code ..."
  const message =
    rawBodyMessage && !err?.status
      ? rawBodyMessage
      : rawTopMessage && !/^Request failed with status code \d+$/i.test(rawTopMessage)
        ? rawTopMessage
        : rawBodyMessage;

  const headerRetry = err?.response?.headers?.["retry-after"];
  const parsedHeaderRetry = headerRetry ? Number(headerRetry) : NaN;
  const retryAfterSeconds =
    typeof err?.retryAfterSeconds === "number" && err.retryAfterSeconds > 0
      ? Math.ceil(err.retryAfterSeconds)
      : typeof data?.retryAfterSeconds === "number" && data.retryAfterSeconds > 0
        ? Math.ceil(data.retryAfterSeconds)
        : Number.isFinite(parsedHeaderRetry) && parsedHeaderRetry > 0
          ? Math.ceil(parsedHeaderRetry)
          : null;

  const remainingAttempts =
    typeof err?.remainingAttempts === "number"
      ? err.remainingAttempts
      : typeof data?.remainingAttempts === "number"
        ? data.remainingAttempts
        : null;

  const expiresAt =
    typeof err?.expiresAt === "string"
      ? err.expiresAt
      : typeof data?.expiresAt === "string"
        ? data.expiresAt
        : null;

  return {
    status,
    code,
    message,
    retryAfterSeconds,
    remainingAttempts,
    expiresAt,
  };
}
