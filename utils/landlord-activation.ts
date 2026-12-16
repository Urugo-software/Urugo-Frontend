import type { ActivateLandlordPayload } from "@/api/auth.api";
import type { MissingIdentityField, UserFacingError } from "@/lib/api-error";
import type { LandlordPlan } from "@/types/auth";

export type ActivationValidationError =
  | "phoneRequired"
  | "phoneInvalid"
  | "nationalIdRequired"
  | "nationalIdInvalid";

export interface BuildActivationInput {
  selectedPlan: LandlordPlan;
  needsPhone: boolean;
  phoneNumber: string;
  needsNationalId: boolean;
  nationalId: string;
}

export type BuildActivationResult =
  | { ok: true; payload: ActivateLandlordPayload }
  | { ok: false; error: ActivationValidationError };

function isValidPhone(value: string): boolean {
  const normalized = value.trim().replace(/[\s().-]/g, "");
  return /^\+?\d{7,15}$/.test(normalized);
}

function isValidRwandaNationalId(value: string): boolean {
  return /^\d{16}$/.test(value.replace(/\s+/g, ""));
}

export function buildLandlordActivationPayload(
  input: BuildActivationInput,
): BuildActivationResult {
  const payload: ActivateLandlordPayload = {
    selectedLandlordPlan: input.selectedPlan,
  };

  if (input.needsPhone) {
    const trimmedPhone = input.phoneNumber.trim();
    if (!trimmedPhone) return { ok: false, error: "phoneRequired" };
    if (!isValidPhone(trimmedPhone)) return { ok: false, error: "phoneInvalid" };
    payload.phoneNumber = trimmedPhone;
  }

  if (input.needsNationalId) {
    const compactId = input.nationalId.replace(/\s+/g, "");
    if (!compactId) return { ok: false, error: "nationalIdRequired" };
    if (!isValidRwandaNationalId(compactId)) return { ok: false, error: "nationalIdInvalid" };
    payload.nationalId = compactId;
  }

  return { ok: true, payload };
}

export type ParsedActivationError =
  | { kind: "missingFields"; missingFields: MissingIdentityField[] }
  | { kind: "rateLimited"; retryAfterSeconds?: number }
  | { kind: "conflict"; message: string }
  | { kind: "forbidden"; message: string }
  | { kind: "error"; message: string }
  | { kind: "unknown" };

function isUserFacingApiError(error: unknown): error is UserFacingError {
  return error instanceof Error && error.name === "UserFacingApiError";
}

export function parseLandlordActivationError(error: unknown): ParsedActivationError {
  if (!isUserFacingApiError(error)) return { kind: "unknown" };
  if (error.status === 400 && error.missingFields && error.missingFields.length > 0) {
    return { kind: "missingFields", missingFields: error.missingFields };
  }
  if (error.status === 429) {
    return { kind: "rateLimited", retryAfterSeconds: error.retryAfterSeconds };
  }
  if (error.status === 409) return { kind: "conflict", message: error.message };
  if (error.status === 403) return { kind: "forbidden", message: error.message };
  return { kind: "error", message: error.message };
}

/**
 * Identifies landlord-scoped TanStack Query keys across both ["landlord", ...]
 * and hyphenated ["landlord-*"] conventions, plus landlord-scoped lease agreements
 * and renter-history keys, while never matching renter, auth, or admin caches.
 */
export function isLandlordCacheQueryKey(queryKey: readonly unknown[]): boolean {
  const root = queryKey[0];
  if (typeof root !== "string") return false;
  if (root === "landlord" || root.startsWith("landlord-")) return true;
  if (root === "lease-agreements" || root === "renter-history") {
    return queryKey[1] === "landlord";
  }
  return false;
}
