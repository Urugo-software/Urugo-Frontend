import api from "@/lib/axios";

export type RentObligationEffectiveStatus =
  | "UNPAID"
  | "PARTIALLY_PAID"
  | "OVERDUE"
  | "PAID"
  | "SETTLED"
  | "WAIVED";

export interface RentObligationDto {
  id: string;
  leaseId: string;
  billingYear: number;
  billingMonth: number;
  periodStart: string;
  periodEnd: string;
  dueDate: string;
  expectedAmount: number;
  amountPaid: number;
  terminationAdjustmentAmount: number;
  waivedAmount: number;
  remainingBalance: number;
  suspendedAmount: number;
  isProrated: boolean;
  status: string;
  effectiveStatus: RentObligationEffectiveStatus;
  pendingReservedAmount?: number;
  isReservedByPendingPayment?: boolean;
  pendingPaymentExpiresAt?: string | null;
}

export interface VerifiedDestinationSummaryDto {
  network: "MTN_MOMO" | "AIRTEL_MONEY" | string;
  maskedPhone: string;
  accountHolderName: string;
  verificationLevel: string;
}

export interface LeaseObligationsResponseDto {
  lease: {
    id: string;
    status: string;
    monthlyRent: number;
    allowInstallments: boolean;
    paymentFrequency: string;
    billingStartDate: string | null;
    billingEndDate: string | null;
  };
  summary: {
    totalObligations: number;
    totalExpectedAmount: number;
    totalAmountPaid: number;
    totalTerminationAdjustmentAmount: number;
    totalWaivedAmount: number;
    totalRemainingBalance: number;
    totalSuspendedAmount: number;
    overdueCount: number;
    overdueAmount: number;
  };
  verifiedDestination?: VerifiedDestinationSummaryDto | null;
  obligations: RentObligationDto[];
}

export interface RenterLeaseSummaryDto {
  id: string;
  propertyId: string;
  status: string;
  monthlyRent: number;
  allowInstallments: boolean;
  startDate: string;
  endDate: string | null;
  property?: {
    id: string;
    title: string;
    address: string;
  };
}

export interface CoveredMonthDto {
  rentObligationId: string;
  billingYear: number;
  billingMonth: number;
  allocatedAmount: number;
  netAllocatedAmount: number;
  isPendingIntent: boolean;
}

export interface RenterPaymentDto {
  id: string;
  leaseId: string;
  amount: number;
  paymentType: string;
  status: string;
  dueDate: string;
  paidDate: string | null;
  daysOverdue: number;
  penaltyAmount: number | null;
  expiresAt?: string | null;
  expiredAt?: string | null;
  failureReason?: string | null;
  createdAt: string;
  coveredMonths: CoveredMonthDto[];
}

export interface RenterPaymentListDto {
  payments: RenterPaymentDto[];
  pagination: {
    total: number;
    page: number;
    pages: number;
    pageSize: number;
  };
}

export interface InitiateRenterPaymentPayload {
  leaseId: string;
  obligationIds: string[];
  amount?: number;
  paymentMethod: "mtn_momo" | "airtel_money" | "bank_transfer" | "cash";
  referenceNumber?: string;
  notes?: string;
  idempotencyKey: string;
}

export interface InitiateRenterPaymentResultDto {
  payment: {
    id: string;
    leaseId: string;
    amount: number;
    status: string;
    paymentMethod: string | null;
    coveredMonths: CoveredMonthDto[];
    createdAt: string;
  };
  idempotentReplay: boolean;
}

export interface RenterDashboardLeaseBreakdownDto {
  leaseId: string;
  propertyTitle: string;
  status: string;
  monthlyRent: number;
  totalPaid: number;
  outstandingBalance: number;
  overdueBalance: number;
  upcomingBalance: number;
  suspendedBalance: number;
  nextDueDate: string | null;
}

export interface RenterRecentPaymentActivityDto {
  id: string;
  leaseId: string;
  amount: number;
  status: string;
  paidDate: string | null;
  createdAt: string;
  expiresAt: string | null;
  expiredAt: string | null;
  failureReason: string | null;
  coveredMonths: CoveredMonthDto[];
}

export interface RenterDashboardStatsDto {
  summary: {
    totalCollected: number;
    totalOutstandingBalance: number;
    overdueBalance: number;
    upcomingBalance: number;
    suspendedBalance: number;
    pendingClaimsCount: number;
    pendingClaimsAmount: number;
    totalLeases: number;
    activeLeases: number;
    obligations: {
      total: number;
      paid: number;
      partiallyPaid: number;
      unpaid: number;
      overdue: number;
      suspended: number;
      waived: number;
    };
  };
  leases: RenterDashboardLeaseBreakdownDto[];
  recentPayments: RenterRecentPaymentActivityDto[];
}

export async function getRenterDashboardStats(): Promise<RenterDashboardStatsDto> {
  const response = await api.get<{ data: RenterDashboardStatsDto }>(
    "/api/renter/dashboard/stats",
  );
  return response.data.data;
}

export async function listRenterLeases(): Promise<RenterLeaseSummaryDto[]> {
  const response = await api.get<{ data: { leases?: RenterLeaseSummaryDto[] } | RenterLeaseSummaryDto[] }>(
    "/api/renter/leases",
  );
  const raw = response.data.data;
  return Array.isArray(raw) ? raw : (raw?.leases ?? []);
}

export async function listRenterLeaseObligations(
  leaseId: string,
): Promise<LeaseObligationsResponseDto> {
  const response = await api.get<{ data: LeaseObligationsResponseDto }>(
    `/api/renter/leases/${encodeURIComponent(leaseId)}/obligations`,
    { params: { page: 1, limit: 50 } },
  );
  return response.data.data;
}

export async function listRenterPayments(
  params: { page?: number; leaseId?: string | null } = {},
): Promise<RenterPaymentListDto> {
  const page = params.page ?? 1;
  const response = await api.get<{ data: RenterPaymentListDto }>(
    "/api/renter/payments",
    {
      params: {
        page,
        ...(params.leaseId ? { leaseId: params.leaseId } : {}),
      },
    },
  );
  return response.data.data;
}

export async function initiateRenterPayment(
  payload: InitiateRenterPaymentPayload,
): Promise<InitiateRenterPaymentResultDto> {
  const response = await api.post<{ data: InitiateRenterPaymentResultDto }>(
    "/api/renter/payments/initiate",
    payload,
    { headers: { "Idempotency-Key": payload.idempotencyKey } },
  );
  return response.data.data;
}

export async function cancelRenterPayment(
  paymentId: string,
  reason?: string,
): Promise<void> {
  await api.post(`/api/renter/payments/${encodeURIComponent(paymentId)}/cancel`, {
    ...(reason ? { reason } : {}),
  });
}
