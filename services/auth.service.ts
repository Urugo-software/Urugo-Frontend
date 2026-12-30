import type { AxiosResponse } from "axios";

import {
  activateLandlordRoleService,
  getAuthSession,
  googleAuthService,
  loginUserService,
  updateLandlordPlanService,
  type ActivateLandlordPayload,
  type AuthSessionRequestOptions,
  type GoogleAuthInput,
} from "@/api/auth.api";
import type { LoginProps } from "@/types";
import type { AuthResponse, AuthUser } from "@/types/auth";
import { getEffectiveUserRoles } from "@/utils/workspace-roles";

export const AUTH_SESSION_QUERY_KEY = ["auth", "session"] as const;

export type LandlordActivationOutcome = "ACTIVATED" | "ALREADY_ACTIVE";

export interface ActivateLandlordResult {
  outcome: LandlordActivationOutcome;
  user: AuthUser;
}

function normalizeAuthUser(user: AuthUser): AuthUser {
  return {
    ...user,
    roles: getEffectiveUserRoles(user),
    isSuperAdmin: user.isSuperAdmin === true,
    staffRoles: Array.isArray(user.staffRoles) ? user.staffRoles : [],
    permissions: Array.isArray(user.permissions) ? user.permissions : [],
  };
}

function userFromResponse(response: AxiosResponse<AuthResponse>): AuthUser {
  const user = response.data?.user ?? response.data?.data?.user;
  if (!user?.id || !user.role || !Array.isArray(user.roles)) {
    throw new Error("The authentication response was incomplete.");
  }
  return normalizeAuthUser(user);
}

export async function loginWithPassword(credentials: LoginProps): Promise<AuthUser> {
  return userFromResponse(await loginUserService(credentials));
}

export async function loginWithGoogle(input: GoogleAuthInput): Promise<AuthUser> {
  return userFromResponse(await googleAuthService(input));
}

export async function loadAuthSession(
  options?: AuthSessionRequestOptions,
): Promise<AuthUser> {
  return userFromResponse(await getAuthSession(options));
}

export async function saveLandlordPlan(
  selectedLandlordPlan: NonNullable<AuthUser["selectedLandlordPlan"]>,
): Promise<AuthUser> {
  return userFromResponse(await updateLandlordPlanService(selectedLandlordPlan));
}

export async function activateLandlordRole(
  payload: ActivateLandlordPayload,
): Promise<ActivateLandlordResult> {
  const response = await activateLandlordRoleService(payload);
  const data = response.data?.data as
    | { outcome?: unknown; user?: AuthUser }
    | undefined;
  const outcome = data?.outcome;
  if (outcome !== "ACTIVATED" && outcome !== "ALREADY_ACTIVE") {
    throw new Error("The landlord activation response was incomplete.");
  }
  const user = userFromResponse(response as AxiosResponse<AuthResponse>);
  return { outcome, user };
}
