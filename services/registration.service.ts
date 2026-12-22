import {
  confirmRenterEmailLinkRequest,
  completePublicLandlordRegistrationRequest,
  getRenterInvitationContextRequest,
  registerLandlordRenterManuallyRequest,
  resendRenterInvitationRequest,
  resendPublicLandlordRegistrationRequest,
  startAdminRenterInvitationRequest,
  startLandlordRenterIdLookupRequest,
  startLandlordRenterInvitationRequest,
  startPublicLandlordRegistrationRequest,
  verifyPublicLandlordRegistrationRequest,
  type LandlordRegistrationIdentity,
  type RenterInvitationIdentity,
} from "@/api/registration.api";
import type { LandlordPlan } from "@/types/auth";
import { toUserFacingApiError } from "@/lib/api-error";
import {
  mapLandlordManualRenterResponse,
  mapLandlordRenterInvitationResponse,
  mapLandlordRenterIdLookupResponse,
  mapRegistrationStartResponse,
  mapRenterInvitationContext,
  type LandlordManualRenterResult,
  type LandlordRenterInvitationResult,
  type LandlordRenterIdLookupResult,
  type RegistrationStartEmailStatus,
  type RegistrationStartResult,
} from "@/mappers/registration.mapper";
import {
  LandlordRenterInvitationError,
  RegistrationCooldownError,
  RegistrationCodeRejectedError,
  RegistrationInvitationRejectedError,
  RegistrationLinkingConflictError,
  RegistrationIdentityConflictError,
  RegistrationResendRejectedError,
} from "@/utils/renter-invitation";

export type RenterInvitationContext = import("@/mappers/registration.mapper").RenterInvitationContext;

function apiStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const value = error as { status?: unknown; response?: { status?: unknown } };
  return typeof value.status === "number" ? value.status
    : typeof value.response?.status === "number" ? value.response.status
    : undefined;
}

function retryAfterSeconds(error: unknown): number {
  if (typeof error !== "object" || error === null) return 60;
  const value = error as { retryAfterSeconds?: unknown; response?: { headers?: Record<string, unknown> } };
  const retryAfter = value.retryAfterSeconds ?? value.response?.headers?.["retry-after"];
  const seconds = Number(retryAfter);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : 60;
}

export interface RenterInvitationQueued {
  requestId: string;
  emailStatus: "QUEUED";
}

export interface PublicLandlordRegistrationQueued extends Omit<RegistrationStartResult, "emailStatus"> {
  emailStatus: RegistrationStartEmailStatus;
}

function apiMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.name !== "UserFacingApiError") {
    return error.message || fallback;
  }
  return toUserFacingApiError(error, fallback).message;
}

function parseQueuedResponse(response: unknown): RenterInvitationQueued;
function parseQueuedResponse(response: unknown, allowResume: true): PublicLandlordRegistrationQueued;
function parseQueuedResponse(
  response: unknown,
  allowResume = false,
): RenterInvitationQueued | PublicLandlordRegistrationQueued {
  const mapped = mapRegistrationStartResponse(response, allowResume);
  if (!mapped) {
    throw new Error(
      "We could not continue registration. If you already have an account, sign in or reset your password. If you started registration earlier, try again using the same email address.",
    );
  }
  return mapped as RenterInvitationQueued | PublicLandlordRegistrationQueued;
}

function apiCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const value = error as {
    code?: unknown;
    response?: { data?: { code?: unknown } };
  };
  const raw =
    typeof value.code === "string"
      ? value.code
      : typeof value.response?.data?.code === "string"
        ? value.response.data.code
        : undefined;
  return raw && /^[A-Z0-9_]{2,64}$/.test(raw) ? raw : undefined;
}

function toLandlordInvitationError(error: unknown): LandlordRenterInvitationError {
  if (error instanceof LandlordRenterInvitationError) return error;

  const status = apiStatus(error);
  const code = apiCode(error);
  const fallback = "We could not start the renter invitation. Please try again.";
  const message = apiMessage(error, fallback);

  if (status === 409) {
    if (code === "ALREADY_ASSOCIATED") {
      return new LandlordRenterInvitationError("ALREADY_ASSOCIATED", message, { status });
    }
    if (code === "SELF_RENTING_NOT_ALLOWED") {
      return new LandlordRenterInvitationError("SELF_RENTING_NOT_ALLOWED", message, { status });
    }
    if (code === "DUPLICATE_REQUEST") {
      return new LandlordRenterInvitationError("DUPLICATE_REQUEST", message, { status });
    }
    if (code === "IDENTITY_CONFLICT") {
      return new LandlordRenterInvitationError("IDENTITY_CONFLICT", message, { status });
    }
    if (code === "IDEMPOTENCY_KEY_REUSED") {
      return new LandlordRenterInvitationError("IDEMPOTENCY_KEY_REUSED", message, { status });
    }
    return new LandlordRenterInvitationError("UNEXPECTED_RESPONSE", message, { status });
  }
  if (status === 400 || status === 422) {
    return new LandlordRenterInvitationError("VALIDATION_ERROR", message, { status });
  }
  if (status === 401) {
    return new LandlordRenterInvitationError("UNAUTHORIZED", message, { status });
  }
  if (status === 403) {
    return new LandlordRenterInvitationError("FORBIDDEN", message, { status });
  }
  if (status === 429) {
    return new LandlordRenterInvitationError("RATE_LIMITED", message, {
      status,
      retryAfterSeconds: retryAfterSeconds(error),
    });
  }
  if (status !== undefined && status >= 500) {
    return new LandlordRenterInvitationError("SERVICE_UNAVAILABLE", message, { status });
  }
  if (status === undefined) {
    return new LandlordRenterInvitationError("NETWORK_ERROR", message);
  }
  return new LandlordRenterInvitationError("UNEXPECTED_RESPONSE", message, { status });
}

export async function startLandlordRenterInvitation(input: {
  identity: RenterInvitationIdentity;
  idempotencyKey: string;
}): Promise<LandlordRenterInvitationResult> {
  try {
    const response = await startLandlordRenterInvitationRequest(
      input.identity,
      input.idempotencyKey,
    );
    const mapped = mapLandlordRenterInvitationResponse(response);
    if (!mapped) {
      throw new LandlordRenterInvitationError(
        "UNEXPECTED_RESPONSE",
        "The server returned an unexpected invitation response. Please check your invitation status or try again.",
      );
    }
    return mapped;
  } catch (error) {
    throw toLandlordInvitationError(error);
  }
}

export async function startLandlordRenterIdLookup(input: {
  nationalId: string;
  idempotencyKey: string;
}): Promise<LandlordRenterIdLookupResult> {
  try {
    const response = await startLandlordRenterIdLookupRequest(input.nationalId, input.idempotencyKey);
    const mapped = mapLandlordRenterIdLookupResponse(response);
    if (!mapped) {
      throw new LandlordRenterInvitationError("UNEXPECTED_RESPONSE", "The server returned an unexpected identity-check response. Please try again.");
    }
    return mapped;
  } catch (error) {
    throw toLandlordInvitationError(error);
  }
}

export async function registerLandlordRenterManually(input: {
  identity: RenterInvitationIdentity;
  idempotencyKey: string;
}): Promise<LandlordManualRenterResult> {
  try {
    const response = await registerLandlordRenterManuallyRequest(
      input.identity,
      input.idempotencyKey,
    );
    const mapped = mapLandlordManualRenterResponse(response);
    if (!mapped) {
      throw new LandlordRenterInvitationError(
        "UNEXPECTED_RESPONSE",
        "The server returned an unexpected registration response. Please check your renters list or try again.",
      );
    }
    return mapped;
  } catch (error) {
    throw toLandlordInvitationError(error);
  }
}

export async function startPublicLandlordRegistration(input: {
  identity: LandlordRegistrationIdentity;
  idempotencyKey: string;
}): Promise<PublicLandlordRegistrationQueued> {
  try {
    const response = await startPublicLandlordRegistrationRequest(
      input.identity,
      input.idempotencyKey,
    );
    return parseQueuedResponse(response, true);
  } catch (error) {
    throw new Error(apiMessage(error, "We could not start your registration. Please try again."));
  }
}

export async function verifyPublicLandlordRegistration(input: {
  requestId: string;
  code: string;
}): Promise<void> {
  try {
    await verifyPublicLandlordRegistrationRequest(
      input.requestId,
      input.code,
    );
  } catch (error) {
    if (apiStatus(error) === 400) throw new RegistrationCodeRejectedError();
    throw new Error(apiMessage(error, "We could not verify that code. Check it and try again."));
  }
}

export async function resendPublicLandlordRegistration(input: {
  requestId: string;
}): Promise<void> {
  try {
    await resendPublicLandlordRegistrationRequest(input.requestId);
  } catch (error) {
    if (apiStatus(error) === 429) {
      throw new RegistrationCooldownError(retryAfterSeconds(error));
    }
    if (apiStatus(error) === 400) {
      throw new RegistrationResendRejectedError();
    }
    throw new Error(apiMessage(error, "We could not request another verification email."));
  }
}

export async function completePublicLandlordRegistration(input: {
  requestId: string;
  code: string;
  password: string;
  confirmation: string;
  selectedLandlordPlan: LandlordPlan;
}): Promise<void> {
  try {
    await completePublicLandlordRegistrationRequest(
      input.requestId,
      input.code,
      input.password,
      input.confirmation,
      input.selectedLandlordPlan,
    );
  } catch (error) {
    throw new Error(apiMessage(error, "We could not complete your registration. Please try again."));
  }
}

export async function startAdminRenterInvitation(input: {
  identity: RenterInvitationIdentity;
  landlordUserId: string;
  idempotencyKey: string;
}): Promise<RenterInvitationQueued> {
  try {
    const response = await startAdminRenterInvitationRequest(
      input.identity,
      input.landlordUserId,
      input.idempotencyKey,
    );
    return parseQueuedResponse(response);
  } catch (error) {
    throw new Error(apiMessage(error, "We could not start the invitation. Please try again."));
  }
}

export async function getRenterInvitationContext(input: {
  requestId: string;
  capabilityToken: string;
}): Promise<RenterInvitationContext> {
  try {
    const response = await getRenterInvitationContextRequest(input.requestId, input.capabilityToken);
    const mapped = mapRenterInvitationContext(response.data, input.requestId);
    if (!mapped) throw new RegistrationInvitationRejectedError();
    return mapped;
  } catch (error) {
    if (error instanceof RegistrationInvitationRejectedError) throw error;
    const status = apiStatus(error);
    if (status === 429) throw new RegistrationCooldownError(retryAfterSeconds(error));
    if (status === 400 || status === 401 || status === 403 || status === 404) {
      throw new RegistrationInvitationRejectedError();
    }
    throw new Error(apiMessage(error, "We could not load this invitation. Please try again."));
  }
}

export async function resendRenterInvitation(input: {
  requestId: string;
  capabilityToken: string;
}): Promise<void> {
  try {
    await resendRenterInvitationRequest(input.requestId, input.capabilityToken);
  } catch (error) {
    const status = apiStatus(error);
    if (status === 429) {
      throw new RegistrationCooldownError(retryAfterSeconds(error));
    }
    if (status === 400 || status === 401 || status === 403 || status === 404) {
      throw new RegistrationInvitationRejectedError();
    }
    throw new Error(apiMessage(error, "We could not request another invitation email."));
  }
}

export async function confirmRenterEmailLink(input: {
  requestId: string;
  capabilityToken: string;
  accountMode: "NEW_ACCOUNT" | "EXISTING_ACCOUNT";
  confirmed: true;
  identity?: Omit<RenterInvitationIdentity, "nationalId"> & { nationalId?: string };
  password?: string;
  confirmation?: string;
}): Promise<void> {
  try {
    await confirmRenterEmailLinkRequest(input.requestId, input.capabilityToken, {
      confirmed: input.confirmed,
      ...(input.accountMode === "NEW_ACCOUNT"
        ? { identity: input.identity, password: input.password, confirmation: input.confirmation }
        : {}),
    });
  } catch (error) {
    const status = apiStatus(error);
    const code = apiCode(error);
    if (status === 429) {
      throw new RegistrationCooldownError(retryAfterSeconds(error));
    }
    if (status === 409 && code === "IDENTITY_CONFLICT") {
      throw new RegistrationIdentityConflictError();
    }
    if (status === 409 && (code === "ALREADY_ASSOCIATED" || code === "SELF_RENTING_NOT_ALLOWED")) {
      throw new RegistrationLinkingConflictError(
        code,
        apiMessage(error, "This invitation could not be confirmed."),
      );
    }
    if (status === 400 || status === 401 || status === 403 || status === 404) {
      throw new RegistrationInvitationRejectedError();
    }
    throw new Error(apiMessage(error, "We could not confirm this invitation. Please try again."));
  }
}
