import api from "@/lib/axios";
import type { AgreementArticle, AgreementLanguage } from "@/types/agreement.types";
import type { LandlordRenterLeaseStatus } from "./landlord-renters.api";

export type LeasePaymentFrequency =
  | "MONTHLY"
  | "QUARTERLY"
  | "SEMI_ANNUALLY"
  | "ANNUALLY";

export interface LandlordLeaseDto {
  id: string;
  propertyId: string;
  unitId: string | null;
  renterId: string;
  landlordId: string;
  startDate: string;
  endDate: string | null;
  graceDays: number;
  graceEndDate: string | null;
  monthlyRent: number;
  initialPayment: number;
  securityDeposit: number;
  paymentFrequency: LeasePaymentFrequency;
  paymentDueDay: number | null;
  initialPaymentMonths: number | null;
  initialPaymentDefault: number | null;
  initialPaymentNegotiationReason: string | null;
  includesWater: boolean;
  includesElectricity: boolean;
  status: LandlordRenterLeaseStatus;
  isActive: boolean;
  notes: string | null;
  contractUrl: string | null;
  activatedAt: string | null;
  createdAt: string;
  updatedAt: string;
  property: {
    id: string;
    title: string;
    propety_number: string;
    address: string;
    city: string;
    district: string;
  };
  unit: { id: string; displayName: string | null } | null;
  renter: {
    id: string;
    name: string;
    email: string;
    phoneNumber: string | null;
  };
}

export interface LandlordLeaseListDto {
  leases: LandlordLeaseDto[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateLandlordLeasePayload {
  propertyId: string;
  unitId?: string;
  renterId: string;
  startDate: string;
  endDate?: string | null;
  monthlyRent?: number;
  initialPayment?: number;
  initialPaymentNegotiationReason?: string;
  securityDeposit?: number | null;
  paymentFrequency?: LeasePaymentFrequency;
  paymentDueDay?: number | null;
  includesWater?: boolean;
  includesElectricity?: boolean;
  notes?: string | null;
  agreement?: {
    templateId?: string | null;
    language: AgreementLanguage;
    articles: AgreementArticle[];
    sendForReview?: boolean;
  };
}

export interface CreateLandlordLeaseResult {
  lease: LandlordLeaseDto;
  replayed: boolean;
  message: string;
}

export async function listLandlordLeases(params: {
  page?: number;
  limit?: number;
  status?: LandlordRenterLeaseStatus;
  propertyId?: string;
} = {}): Promise<LandlordLeaseListDto> {
  const response = await api.get<{ data: LandlordLeaseListDto }>(
    "/api/landlord/leases",
    { params },
  );
  return response.data.data;
}

export async function createLandlordLease(
  payload: CreateLandlordLeasePayload,
  idempotencyKey: string,
): Promise<CreateLandlordLeaseResult> {
  const response = await api.post<{
    success: boolean;
    message: string;
    data: LandlordLeaseDto;
  }>("/api/landlord/leases", payload, {
    headers: { "Idempotency-Key": idempotencyKey },
  });
  return {
    lease: response.data.data,
    replayed: response.status === 200,
    message: response.data.message,
  };
}

export async function updateLandlordLeaseStatus(
  leaseId: string,
  payload: { status: LandlordRenterLeaseStatus; notes?: string },
): Promise<LandlordLeaseDto> {
  const response = await api.patch<{
    success: boolean;
    message: string;
    data: LandlordLeaseDto;
  }>(`/api/landlord/leases/${encodeURIComponent(leaseId)}/status`, payload);
  return response.data.data;
}
