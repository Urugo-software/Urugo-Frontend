import api from "@/lib/axios";

export interface RenterInvitationIdentity {
  name: string;
  email: string;
  phoneNumber: string;
  nationalId: string;
}

export type LandlordRegistrationIdentity = RenterInvitationIdentity;

export type LandlordInvitationOutcome = "CREATED" | "IDEMPOTENT_REPLAY";
export type LandlordInvitationEmailStatus = "QUEUED" | "ALREADY_QUEUED";

export interface LandlordRenterInvitationResponse {
  success: true;
  message: string;
  data: {
    requestId: string;
    outcome?: LandlordInvitationOutcome;
    replayed?: boolean;
    emailStatus: LandlordInvitationEmailStatus;
  };
}

export type LandlordManualRenterResponse =
  | {
      success: true;
      message: string;
      data: {
        requestId: string;
        renterId: string;
        outcome?: LandlordInvitationOutcome;
        replayed?: boolean;
        associationStatus?: "ACTIVE";
        accountStatus?: "PENDING_ACTIVATION";
      };
    }
  | {
      success: true;
      message: string;
      data: {
        requestId: string;
        outcome?: LandlordInvitationOutcome;
        replayed?: boolean;
        associationStatus: "PENDING_CONSENT";
        accountStatus: "EXISTING_ACCOUNT_CONSENT_REQUIRED";
        emailStatus: LandlordInvitationEmailStatus;
      };
    };

export interface RenterInvitationStartResponse {
  success: true;
  message: string;
  data: {
    requestId: string;
    emailStatus: "QUEUED" | "RESENT" | "COOLDOWN";
    retryAfterSeconds?: number;
  };
}

export interface RegistrationActionResponse {
  success: boolean;
  message?: string;
  data?: Record<string, unknown>;
}

export const startLandlordRenterInvitationRequest = (
  identity: RenterInvitationIdentity,
  idempotencyKey: string,
) =>
  api.post<LandlordRenterInvitationResponse>(
    "/api/landlord/renters",
    { identity },
    { headers: { "Idempotency-Key": idempotencyKey } },
  );

export const registerLandlordRenterManuallyRequest = (
  identity: RenterInvitationIdentity,
  idempotencyKey: string,
) =>
  api.post<LandlordManualRenterResponse>(
    "/api/landlord/renters/manual",
    { identity },
    { headers: { "Idempotency-Key": idempotencyKey } },
  );

export const startPublicLandlordRegistrationRequest = (
  identity: LandlordRegistrationIdentity,
  idempotencyKey: string,
) =>
  api.post<RenterInvitationStartResponse>(
    "/api/auth/register",
    { identity },
    { headers: { "Idempotency-Key": idempotencyKey } },
  );

export const verifyPublicLandlordRegistrationRequest = (
  requestId: string,
  code: string,
) =>
  api.post<RegistrationActionResponse>(
    `/api/requests/${encodeURIComponent(requestId)}/participants/APPLICANT/verify`,
    { code },
  );

export const resendPublicLandlordRegistrationRequest = (
  requestId: string,
) =>
  api.post<RegistrationActionResponse>(
    `/api/requests/${encodeURIComponent(requestId)}/participants/APPLICANT/resend`,
    {},
  );

export const completePublicLandlordRegistrationRequest = (
  requestId: string,
  code: string,
  password: string,
  confirmation: string,
  selectedLandlordPlan: "LISTING_ONLY" | "MANAGED_PLAN",
) =>
  api.post<RegistrationActionResponse>(
    `/api/requests/${encodeURIComponent(requestId)}/password`,
    { code, password, confirmation, selectedLandlordPlan },
  );

export const startAdminRenterInvitationRequest = (
  identity: RenterInvitationIdentity,
  landlordUserId: string,
  idempotencyKey: string,
) =>
  api.post<RenterInvitationStartResponse>(
    "/api/admin/renters",
    { identity, landlordUserId },
    { headers: { "Idempotency-Key": idempotencyKey } },
  );

export interface RegistrationInvitationContextResponse {
  success: true;
  message?: string;
  data: {
    requestId: string;
    status: RegistrationRequestStatusResponse["data"]["status"];
    accountMode: "NEW_ACCOUNT" | "EXISTING_ACCOUNT";
    requiresAuthentication: boolean;
    matchesCurrentSession?: boolean;
  };
}

export const getRenterInvitationContextRequest = (
  requestId: string,
  capabilityToken: string,
) =>
  api.get<RegistrationInvitationContextResponse>(
    `/api/requests/${encodeURIComponent(requestId)}/invitation-context`,
    { headers: { "x-capability-token": capabilityToken } },
  );

export const verifyRenterInvitationRequest = (
  requestId: string,
  capabilityToken: string,
  code: string,
) =>
  api.post<RegistrationActionResponse>(
    `/api/requests/${encodeURIComponent(requestId)}/participants/RENTER/verify`,
    { code },
    { headers: { "x-capability-token": capabilityToken } },
  );

export const resendRenterInvitationRequest = (
  requestId: string,
  capabilityToken: string,
) =>
  api.post<RegistrationActionResponse>(
    `/api/requests/${encodeURIComponent(requestId)}/participants/RENTER/resend`,
    {},
    { headers: { "x-capability-token": capabilityToken } },
  );

export interface RegistrationRequestStatusResponse {
  success: true;
  message?: string;
  data: {
    requestId: string;
    kind: "SELF_REGISTRATION" | "LANDLORD_INITIATED" | "ADMIN_INITIATED";
    status:
      | "PENDING_EMAIL_VERIFICATION"
      | "PENDING_PASSWORD_SETUP"
      | "PENDING_CONSENT"
      | "COMPLETED"
      | "REJECTED"
      | "CANCELLED"
      | "EXPIRED"
      | "IDENTITY_CONFLICT";
    expiresAt: string;
    applicantEmailVerified: boolean;
    landlordConsented: boolean;
    renterConsented: boolean;
    renterId?: string;
    emailDeliveryStatus?: "QUEUED" | "SENT";
  };
}

export interface PendingLandlordInvitationDto {
  requestId: string;
  renterName: string;
  renterEmail: string;
  status:
    | "PENDING_EMAIL_VERIFICATION"
    | "PENDING_PASSWORD_SETUP"
    | "PENDING_CONSENT";
  expiresAt: string;
  createdAt: string;
}

export const listPendingLandlordRenterInvitationsRequest = () =>
  api.get<{ success: true; data: { invitations: PendingLandlordInvitationDto[] } }>(
    "/api/landlord/renters/pending-invitations",
  );

export const cancelRegistrationRequest = (requestId: string, reason?: string) =>
  api.post<{ success: true; message: string; data: { requestId: string; status: "CANCELLED" } }>(
    `/api/requests/${encodeURIComponent(requestId)}/cancel`,
    reason ? { reason } : {},
  );

export const getRegistrationRequestStatusRequest = (requestId: string) =>
  api.get<RegistrationRequestStatusResponse>(
    `/api/requests/${encodeURIComponent(requestId)}`,
  );

export const activateRenterInvitationRequest = (
  requestId: string,
  capabilityToken: string,
  password: string,
  confirmation: string,
) =>
  api.post<RegistrationActionResponse>(
    `/api/requests/${encodeURIComponent(requestId)}/renter-password`,
    { password, confirmation },
    { headers: { "x-capability-token": capabilityToken } },
  );
