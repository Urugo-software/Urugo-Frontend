import api from "@/lib/axios";
import type { LoginProps } from "@/types";
import type { LandlordPlan } from "@/types/auth";

export interface GoogleAuthInput {
  idToken: string;
  intent: "sign_in";
}

export const loginUserService = (credentials: LoginProps) =>
  api.post("/api/auth/login", {
    identifier: credentials.identifier,
    password: credentials.password,
  });

export const googleAuthService = (input: GoogleAuthInput) =>
  api.post("/api/auth/google", input);

export interface AuthSessionRequestOptions {
  skipAuthRefresh?: boolean;
}

export const getAuthSession = (options?: AuthSessionRequestOptions) =>
  api.get(
    "/api/auth/session",
    options?.skipAuthRefresh ? { _skipAuthRefresh: true } : undefined,
  );

export const refreshAuthSession = () => api.post("/api/auth/refresh");

export const logoutUserService = () => api.post("/api/auth/logout");

export interface ActivateLandlordPayload {
  selectedLandlordPlan: LandlordPlan;
  phoneNumber?: string;
  nationalId?: string;
}

export const updateLandlordPlanService = (selectedLandlordPlan: LandlordPlan) =>
  api.patch("/api/auth/landlord/plan", { selectedLandlordPlan });

export const activateLandlordRoleService = (payload: ActivateLandlordPayload) =>
  api.post("/api/auth/landlord/activate", payload);
