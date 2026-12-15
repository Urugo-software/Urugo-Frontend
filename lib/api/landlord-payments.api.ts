import api from "@/lib/axios";
import type { LeaseObligationsResponseDto } from "@/lib/api/renter-payments.api";

export type LandlordPaymentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PAID"
  | "OVERDUE"
  | "PARTIAL"
  | "FAILED"
  | "CANCELLED"
  | "EXPIRED"
  | "REFUNDED"
  | "REVERSED"
  | "GRACE";

export interface LandlordCoveredMonthDto {
  rentObligationId: string;
  billingYear: number;
  billingMonth: number;
  allocatedAmount: number;
  netAllocatedAmount: number;
  isPendingIntent: boolean;
}

export type LandlordPaymentType =
  | "INITIAL_PAYMENT"
  | "MONTHLY_RENT"
  | "PENALTY"
  | "CUSTOMIZATION";

export interface LandlordPaymentDto {
  id: string;
  leaseId: string;
  renterId: string;
  landlordId: string;
  amount: number;
  paymentType: LandlordPaymentType;
  status: LandlordPaymentStatus;
  dueDate: string;
  paidDate: string | null;
  paymentMethod: string | null;
  transactionId: string | null;
  daysOverdue: number;
  penaltyAmount: number;
  receiptUrl: string | null;
  notes: string | null;
  confirmedAt?: string | null;
  cancelledAt?: string | null;
  failedAt?: string | null;
  failureReason?: string | null;
  coveredMonths?: LandlordCoveredMonthDto[];
  createdAt: string;
  updatedAt: string;
  renter: {
    id: string;
    name: string;
    email: string;
    phoneNumber: string | null;
  };
  lease: {
    id: string;
    propertyId: string;
    monthlyRent: number;
    status: string;
    property: {
      id: string;
      title: string;
      address: string;
      propety_number: string;
    };
  };
}

export interface LandlordPaymentListDto {
  payments: LandlordPaymentDto[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface LandlordPaymentListParams {
  page?: number;
  limit?: number;
  leaseId?: string;
  status?: LandlordPaymentStatus;
  paymentType?: LandlordPaymentType;
}

export async function listLandlordPayments(
  params: LandlordPaymentListParams = {},
): Promise<LandlordPaymentListDto> {
  const response = await api.get<{ data: LandlordPaymentListDto }>(
    "/api/landlord/payments",
    { params },
  );
  return response.data.data;
}

export interface RecordOfflineRentPaymentPayload {
  leaseId: string;
  obligationIds: string[];
  amount: number;
  paymentType: "MONTHLY_RENT";
  paymentMethod: string;
  paidDate: string;
  transactionId?: string;
  notes?: string;
  idempotencyKey: string;
}

export async function listLandlordLeaseObligations(
  leaseId: string,
): Promise<LeaseObligationsResponseDto> {
  const response = await api.get<{ data: LeaseObligationsResponseDto }>(
    `/api/landlord/leases/${encodeURIComponent(leaseId)}/obligations`,
    { params: { limit: 100 } },
  );
  return response.data.data;
}

export async function recordLandlordOfflinePayment(
  payload: RecordOfflineRentPaymentPayload,
): Promise<LandlordPaymentDto> {
  const response = await api.post<{ data: LandlordPaymentDto }>(
    "/api/landlord/payments/record-offline",
    payload,
  );
  return response.data.data;
}

export async function confirmLandlordPayment(
  paymentId: string,
  notes?: string,
): Promise<void> {
  await api.post(`/api/landlord/payments/${encodeURIComponent(paymentId)}/confirm`, {
    ...(notes ? { notes } : {}),
  });
}

export async function rejectLandlordPayment(
  paymentId: string,
  reason?: string,
): Promise<void> {
  await api.post(`/api/landlord/payments/${encodeURIComponent(paymentId)}/reject`, {
    ...(reason ? { reason } : {}),
  });
}
