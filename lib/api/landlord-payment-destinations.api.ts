import api from "@/lib/axios";
import type {
  DestinationVerificationLevel,
  MobileMoneyNetwork,
  PaymentDestinationStatus,
} from "@/utils/payment-destinations";

export interface DestinationChallengeMetaDto {
  attemptCount: number;
  maxAttempts: number;
  remainingAttempts: number;
  issuedAt: string;
  expiresAt: string;
  resendNotBefore: string;
}

export interface LandlordPaymentDestinationDto {
  id: string;
  network: MobileMoneyNetwork;
  maskedPhone: string;
  accountHolderName: string;
  label: string | null;
  status: PaymentDestinationStatus;
  verificationLevel: DestinationVerificationLevel;
  isDefault: boolean;
  otpVerifiedAt: string | null;
  providerVerifiedAt: string | null;
  deactivatedAt: string | null;
  deactivatedReason: string | null;
  createdAt: string;
  updatedAt: string;
  verificationNotice: string;
  activeChallenge: DestinationChallengeMetaDto | null;
}

export interface CreatePaymentDestinationPayload {
  network: MobileMoneyNetwork;
  phoneNumber: string;
  accountHolderName: string;
  label?: string | null;
}

export interface UpdatePaymentDestinationPayload {
  accountHolderName?: string;
  label?: string | null;
  isDefault?: boolean;
}

export async function listLandlordPaymentDestinations(): Promise<
  LandlordPaymentDestinationDto[]
> {
  const response = await api.get<{
    data: { destinations: LandlordPaymentDestinationDto[] };
  }>("/api/landlord/payment-destinations");
  return response.data.data.destinations;
}

export async function createLandlordPaymentDestination(
  payload: CreatePaymentDestinationPayload,
): Promise<LandlordPaymentDestinationDto> {
  const response = await api.post<{ data: LandlordPaymentDestinationDto }>(
    "/api/landlord/payment-destinations",
    payload,
  );
  return response.data.data;
}

export async function updateLandlordPaymentDestination(
  id: string,
  payload: UpdatePaymentDestinationPayload,
): Promise<LandlordPaymentDestinationDto> {
  const response = await api.patch<{ data: LandlordPaymentDestinationDto }>(
    `/api/landlord/payment-destinations/${encodeURIComponent(id)}`,
    payload,
  );
  return response.data.data;
}

export async function verifyLandlordPaymentDestination(
  id: string,
  code: string,
): Promise<LandlordPaymentDestinationDto> {
  const response = await api.post<{ data: LandlordPaymentDestinationDto }>(
    `/api/landlord/payment-destinations/${encodeURIComponent(id)}/verification/verify`,
    { code },
  );
  return response.data.data;
}

export async function resendLandlordPaymentDestinationOtp(
  id: string,
): Promise<LandlordPaymentDestinationDto> {
  const response = await api.post<{ data: LandlordPaymentDestinationDto }>(
    `/api/landlord/payment-destinations/${encodeURIComponent(id)}/verification/resend`,
  );
  return response.data.data;
}

export async function activateLandlordPaymentDestination(
  id: string,
): Promise<LandlordPaymentDestinationDto> {
  const response = await api.post<{ data: LandlordPaymentDestinationDto }>(
    `/api/landlord/payment-destinations/${encodeURIComponent(id)}/activate`,
  );
  return response.data.data;
}

export async function deactivateLandlordPaymentDestination(
  id: string,
  reason?: string,
): Promise<LandlordPaymentDestinationDto> {
  const response = await api.post<{ data: LandlordPaymentDestinationDto }>(
    `/api/landlord/payment-destinations/${encodeURIComponent(id)}/deactivate`,
    reason ? { reason } : {},
  );
  return response.data.data;
}

export async function revokeLandlordPaymentDestination(
  id: string,
  reason?: string,
): Promise<LandlordPaymentDestinationDto> {
  const response = await api.post<{ data: LandlordPaymentDestinationDto }>(
    `/api/landlord/payment-destinations/${encodeURIComponent(id)}/revoke`,
    reason ? { reason } : {},
  );
  return response.data.data;
}
