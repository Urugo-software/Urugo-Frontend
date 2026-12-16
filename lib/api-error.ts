import axios, { type AxiosError } from "axios";

type ApiErrorContext = "login" | "google" | "default";

export type MissingIdentityField = "phoneNumber" | "nationalId";

export type UserFacingError = Error & {
  status?: number;
  code?: string;
  retryAfterSeconds?: number;
  remainingAttempts?: number;
  expiresAt?: string;
  missingFields?: MissingIdentityField[];
  name: "UserFacingApiError";
};

function safeResponseCode(error: AxiosError<{ code?: unknown }>): string | undefined {
  const value = error.response?.data?.code;
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return /^[A-Z0-9_]{2,64}$/.test(trimmed) ? trimmed : undefined;
}

function safeResponseMessage(error: AxiosError<{ message?: unknown }>): string | null {
  const value = error.response?.data?.message;
  if (typeof value !== "string") return null;

  const message = value.trim();
  if (
    !message || message.length > 180 || /[\r\n]/.test(message) ||
    /(stack|traceback|prisma|sql|database|axioserror|request failed with status|econn| at \w+\s*\()/i.test(message) ||
    /(?:[A-Z]:\\|\/var\/|\/home\/|https?:\/\/)/i.test(message)
  ) return null;

  return message;
}

function messageForStatus(status: number | undefined, context: ApiErrorContext, backendMessage: string | null, fallback: string): string {
  if (context === "login" && status === 401) {
    return "The email or phone number and password do not match an active account.";
  }
  if (context === "google" && (status === 400 || status === 401 || status === 403)) {
    return "We couldn't verify an eligible Urugo account with Google. Try signing in with your password or contact support.";
  }

  switch (status) {
    case 400:
    case 422:
      return backendMessage ?? "Please check the information and try again.";
    case 401:
      return "Your session may have expired. Please sign in again to continue.";
    case 403:
      return "This account is not authorized to complete that request.";
    case 404:
      return "This Urugo service is temporarily unavailable. Please try again later.";
    case 409:
      return "We couldn't complete this request. Check the information or contact Urugo support.";
    case 410:
      return "This code or invitation has expired. Request a new one and try again.";
    case 429:
      return "There have been too many attempts. Please wait a little before trying again.";
    case 500:
    case 502:
    case 503:
    case 504:
      return "Urugo is temporarily unavailable. Please try again shortly.";
    default:
      return backendMessage ?? fallback;
  }
}

/** Converts transport and API failures into short user-facing messages without exposing internals. */
export function toUserFacingApiError(
  error: unknown,
  fallback = "We couldn't complete your request. Please try again.",
  context: ApiErrorContext = "default",
): UserFacingError {
  if (error instanceof Error && error.name === "UserFacingApiError") {
    return error as UserFacingError;
  }

  if (!axios.isAxiosError(error)) {
    const unexpected = new Error(fallback) as UserFacingError;
    unexpected.name = "UserFacingApiError";
    return unexpected;
  }

  const apiError = error as AxiosError<{
    message?: unknown;
    code?: unknown;
    retryAfterSeconds?: unknown;
    remainingAttempts?: unknown;
    expiresAt?: unknown;
    data?: { missingFields?: unknown };
  }>;
  const status = apiError.response?.status;
  const backendMessage = safeResponseMessage(apiError);
  const code = safeResponseCode(apiError);
  const message = status === undefined
    ? "We couldn't connect to Urugo. Check your internet connection and try again."
    : messageForStatus(status, context, backendMessage, fallback);
  const result = new Error(message) as UserFacingError;
  result.name = "UserFacingApiError";
  if (status !== undefined) {
    result.status = status;
    const headerRetry = Number(apiError.response?.headers?.["retry-after"]);
    const bodyRetry = Number(apiError.response?.data?.retryAfterSeconds);
    const retryAfter =
      Number.isFinite(headerRetry) && headerRetry > 0
        ? headerRetry
        : Number.isFinite(bodyRetry) && bodyRetry > 0
          ? bodyRetry
          : NaN;
    if (Number.isFinite(retryAfter) && retryAfter > 0 && retryAfter <= 86_400) {
      result.retryAfterSeconds = Math.ceil(retryAfter);
    }
    const rawAttempts = apiError.response?.data?.remainingAttempts;
    if (typeof rawAttempts === "number" && Number.isInteger(rawAttempts) && rawAttempts >= 0 && rawAttempts <= 100) {
      result.remainingAttempts = rawAttempts;
    }
    const rawExpires = apiError.response?.data?.expiresAt;
    if (
      typeof rawExpires === "string" &&
      rawExpires.length <= 40 &&
      /^\d{4}-\d{2}-\d{2}T/.test(rawExpires) &&
      Number.isFinite(Date.parse(rawExpires))
    ) {
      result.expiresAt = rawExpires;
    }
    const rawMissingFields = apiError.response?.data?.data?.missingFields;
    if (Array.isArray(rawMissingFields)) {
      const validMissing = rawMissingFields.filter(
        (field): field is MissingIdentityField =>
          field === "phoneNumber" || field === "nationalId",
      );
      if (validMissing.length > 0) {
        result.missingFields = [...new Set(validMissing)];
      }
    }
  }
  if (code) {
    result.code = code;
  }
  return result;
}
