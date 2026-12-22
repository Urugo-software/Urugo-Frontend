const REQUEST_ID_PATTERN = /^[A-Za-z0-9_-]{8,128}$/;
const CAPABILITY_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const OTP_PATTERN = /^\d{6}$/;
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?\d{7,15}$/;
const NATIONAL_ID_PATTERN = /^\d{16}$/;

export type LandlordRenterInvitationErrorCode =
  | "DUPLICATE_REQUEST"
  | "ALREADY_ASSOCIATED"
  | "SELF_RENTING_NOT_ALLOWED"
  | "IDENTITY_CONFLICT"
  | "IDEMPOTENCY_KEY_REUSED"
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "RATE_LIMITED"
  | "SERVICE_UNAVAILABLE"
  | "NETWORK_ERROR"
  | "UNEXPECTED_RESPONSE";

export class LandlordRenterInvitationError extends Error {
  readonly code: LandlordRenterInvitationErrorCode;
  readonly status?: number;
  readonly retryAfterSeconds?: number;

  constructor(
    code: LandlordRenterInvitationErrorCode,
    message: string,
    options?: { status?: number; retryAfterSeconds?: number },
  ) {
    super(message);
    this.name = "LandlordRenterInvitationError";
    this.code = code;
    this.status = options?.status;
    this.retryAfterSeconds = options?.retryAfterSeconds;
  }
}

export interface LandlordRenterInvitationFormInput {
  name: string;
  email: string;
  phoneNumber: string;
  nationalId: string;
}

export type LandlordRenterInvitationFieldErrorCode =
  | "name_required"
  | "name_min"
  | "email_required"
  | "email_invalid"
  | "phone_required"
  | "phone_invalid"
  | "national_id_required"
  | "national_id_invalid";

export interface LandlordRenterInvitationFieldErrors {
  name?: LandlordRenterInvitationFieldErrorCode;
  email?: LandlordRenterInvitationFieldErrorCode;
  phoneNumber?: LandlordRenterInvitationFieldErrorCode;
  nationalId?: LandlordRenterInvitationFieldErrorCode;
}

export const EMPTY_LANDLORD_RENTER_INVITATION_FORM: LandlordRenterInvitationFormInput = {
  name: "",
  email: "",
  phoneNumber: "",
  nationalId: "",
};

export const LANDLORD_RENTER_INVITATION_FIELD_ERROR_KEYS: Record<
  LandlordRenterInvitationFieldErrorCode,
  string
> = {
  name_required: "validation.nameRequired",
  name_min: "validation.nameMin",
  email_required: "validation.emailRequired",
  email_invalid: "validation.emailInvalid",
  phone_required: "validation.phoneRequired",
  phone_invalid: "validation.phoneInvalid",
  national_id_required: "validation.nationalIdRequired",
  national_id_invalid: "validation.nationalIdInvalid",
};

export function normalizeLandlordRenterInvitationIdentity(
  input: LandlordRenterInvitationFormInput,
): LandlordRenterInvitationFormInput {
  return {
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phoneNumber: input.phoneNumber.trim().replace(/[\s().-]/g, ""),
    nationalId: input.nationalId.trim().replace(/\s+/g, ""),
  };
}

export function validateLandlordRenterInvitationInput(
  input: LandlordRenterInvitationFormInput,
): LandlordRenterInvitationFieldErrors {
  const normalized = normalizeLandlordRenterInvitationIdentity(input);
  const errors: LandlordRenterInvitationFieldErrors = {};

  if (!normalized.name) {
    errors.name = "name_required";
  } else if (normalized.name.length < 2) {
    errors.name = "name_min";
  }

  if (!normalized.email) {
    errors.email = "email_required";
  } else if (!EMAIL_PATTERN.test(normalized.email)) {
    errors.email = "email_invalid";
  }

  if (!normalized.phoneNumber) {
    errors.phoneNumber = "phone_required";
  } else if (!PHONE_PATTERN.test(normalized.phoneNumber)) {
    errors.phoneNumber = "phone_invalid";
  }

  if (!normalized.nationalId) {
    errors.nationalId = "national_id_required";
  } else if (!NATIONAL_ID_PATTERN.test(normalized.nationalId)) {
    errors.nationalId = "national_id_invalid";
  }

  return errors;
}

export function validateRenterNationalIdInput(value: string): LandlordRenterInvitationFieldErrors {
  const nationalId = value.trim().replace(/\s+/g, "");
  if (!nationalId) return { nationalId: "national_id_required" };
  return NATIONAL_ID_PATTERN.test(nationalId) ? {} : { nationalId: "national_id_invalid" };
}

export function validateLandlordRenterInvitationEmailAndIdInput(
  input: Pick<LandlordRenterInvitationFormInput, "email" | "nationalId">,
): LandlordRenterInvitationFieldErrors {
  const errors: LandlordRenterInvitationFieldErrors = {
    ...validateRenterNationalIdInput(input.nationalId),
  };
  const email = input.email.trim().toLowerCase();
  if (!email) {
    errors.email = "email_required";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "email_invalid";
  }
  return errors;
}

export function buildInvitationIdentitySignature(
  input: LandlordRenterInvitationFormInput,
): string {
  const normalized = normalizeLandlordRenterInvitationIdentity(input);
  return JSON.stringify(normalized);
}

export class RegistrationCooldownError extends Error {
  readonly retryAfterSeconds: number;

  constructor(retryAfterSeconds: number) {
    super("Please wait before requesting another code.");
    this.name = "RegistrationCooldownError";
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

export class RegistrationInvitationRejectedError extends Error {
  constructor() {
    super("This invitation is no longer valid.");
    this.name = "RegistrationInvitationRejectedError";
  }
}

export class RegistrationCodeRejectedError extends Error {
  constructor() {
    super("The verification code was rejected.");
    this.name = "RegistrationCodeRejectedError";
  }
}

export class RegistrationResendRejectedError extends Error {
  constructor() {
    super("A new verification code could not be requested.");
    this.name = "RegistrationResendRejectedError";
  }
}

export class RegistrationLinkingConflictError extends Error {
  readonly code: "ALREADY_ASSOCIATED" | "SELF_RENTING_NOT_ALLOWED";

  constructor(code: "ALREADY_ASSOCIATED" | "SELF_RENTING_NOT_ALLOWED", message: string) {
    super(message);
    this.name = "RegistrationLinkingConflictError";
    this.code = code;
  }
}

export class RegistrationIdentityConflictError extends Error {
  constructor() {
    super("The identity details do not match the invitation.");
    this.name = "RegistrationIdentityConflictError";
  }
}

export function isLandlordInvitationConflictError(
  code: LandlordRenterInvitationErrorCode,
): boolean {
  return (
    code === "DUPLICATE_REQUEST" ||
    code === "ALREADY_ASSOCIATED" ||
    code === "SELF_RENTING_NOT_ALLOWED" ||
    code === "IDENTITY_CONFLICT" ||
    code === "IDEMPOTENCY_KEY_REUSED"
  );
}

export const LANDLORD_RENTER_REGISTRATION_ERROR_KEYS: Record<
  LandlordRenterInvitationErrorCode,
  string
> = {
  DUPLICATE_REQUEST: "errors.duplicateRequest",
  ALREADY_ASSOCIATED: "errors.alreadyAssociated",
  SELF_RENTING_NOT_ALLOWED: "errors.selfRentingNotAllowed",
  IDENTITY_CONFLICT: "errors.identityConflict",
  IDEMPOTENCY_KEY_REUSED: "errors.idempotencyKeyReused",
  VALIDATION_ERROR: "errors.validation",
  UNAUTHORIZED: "errors.unauthorized",
  FORBIDDEN: "errors.forbidden",
  RATE_LIMITED: "errors.rateLimited",
  SERVICE_UNAVAILABLE: "errors.serviceUnavailable",
  NETWORK_ERROR: "errors.network",
  UNEXPECTED_RESPONSE: "errors.unexpected",
};

export function isValidRenterInvitationReference(value: string): boolean {
  return REQUEST_ID_PATTERN.test(value.trim());
}

export function isValidRenterInvitationCapability(value: string): boolean {
  return CAPABILITY_PATTERN.test(value.trim());
}

export function isValidRenterInvitationCode(value: string): boolean {
  return OTP_PATTERN.test(value);
}

export function isValidRenterActivationPassword(value: string): boolean {
  return PASSWORD_PATTERN.test(value);
}

export type ParsedRenterInvitationHash =
  | { status: "empty" }
  | { status: "valid"; requestId: string; capability: string }
  | { status: "invalid" };

/**
 * Parses renter activation capability details strictly from the URL fragment (#...).
 * Capability values are never accepted from query parameters.
 */
export function parseRenterInvitationHash(hash: string): ParsedRenterInvitationHash {
  const raw = hash.startsWith("#") ? hash.slice(1).trim() : hash.trim();
  if (!raw) return { status: "empty" };

  const params = new URLSearchParams(raw);
  const requestId = params.get("requestId")?.trim() ?? "";
  const capability = params.get("capability")?.trim() ?? "";

  if (
    !isValidRenterInvitationReference(requestId) ||
    !isValidRenterInvitationCapability(capability)
  ) {
    return { status: "invalid" };
  }

  return { status: "valid", requestId, capability };
}

export type InvitationBannerDisplayState =
  | "pending"
  | "queued"
  | "sent"
  | "accepted"
  | "closed";

export function resolveInvitationBannerDisplayState(statusData?: {
  status: string;
  renterId?: string;
  emailDeliveryStatus?: "QUEUED" | "SENT";
}): InvitationBannerDisplayState {
  if (statusData?.status === "COMPLETED" && Boolean(statusData.renterId)) {
    return "accepted";
  }
  if (
    statusData?.status === "EXPIRED" ||
    statusData?.status === "CANCELLED" ||
    statusData?.status === "REJECTED"
  ) {
    return "closed";
  }
  if (statusData?.emailDeliveryStatus === "SENT") {
    return "sent";
  }
  if (statusData?.emailDeliveryStatus === "QUEUED") {
    return "queued";
  }
  return "pending";
}

export type InvitationFeedbackDisplayState =
  | "invitationQueued"
  | "existingAccountConsentPending"
  | "existingAccountConsentPendingReplayed"
  | "invitationReplayed"
  | "invitationSent"
  | "invitationAccepted"
  | "invitationClosed"
  | "manualCreated"
  | "manualReplayed"
  | "manualPendingConsent"
  | "manualPendingConsentReplayed";

export function resolveInvitationFeedbackDisplayState(
  outcome: {
    method: "invitation" | "manual" | "existing";
    replayed?: boolean;
    outcome?: string;
    associationStatus?: "ACTIVE" | "PENDING_CONSENT";
  },
  liveStatus?: {
    status: string;
    renterId?: string;
    emailDeliveryStatus?: "QUEUED" | "SENT";
  },
): InvitationFeedbackDisplayState {
  const isReplay = Boolean(outcome.replayed || outcome.outcome === "IDEMPOTENT_REPLAY");
  if (outcome.method === "existing") {
    if (liveStatus) {
      const bannerState = resolveInvitationBannerDisplayState(liveStatus);
      if (bannerState === "accepted") return "invitationAccepted";
      if (bannerState === "closed") return "invitationClosed";
    }
    return isReplay ? "existingAccountConsentPendingReplayed" : "existingAccountConsentPending";
  }
  if (outcome.method === "manual" && outcome.associationStatus === "PENDING_CONSENT") {
    if (liveStatus) {
      const bannerState = resolveInvitationBannerDisplayState(liveStatus);
      if (bannerState === "accepted") return "invitationAccepted";
      if (bannerState === "closed") return "invitationClosed";
    }
    return isReplay ? "manualPendingConsentReplayed" : "manualPendingConsent";
  }
  if (outcome.method === "manual") {
    return isReplay ? "manualReplayed" : "manualCreated";
  }
  if (liveStatus) {
    const bannerState = resolveInvitationBannerDisplayState(liveStatus);
    if (bannerState === "accepted") return "invitationAccepted";
    if (bannerState === "sent") return "invitationSent";
    if (bannerState === "closed") return "invitationClosed";
  }
  return isReplay ? "invitationReplayed" : "invitationQueued";
}
