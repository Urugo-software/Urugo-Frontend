import api from "@/lib/axios";
import type { LandlordCoveredMonthDto, LandlordPaymentStatus } from "@/lib/api/landlord-payments.api";

export interface DashboardObligationCountsDto {
  total: number;
  paid: number;
  partiallyPaid: number;
  unpaid: number;
  overdue: number;
  suspended: number;
  waived: number;
}

export interface DashboardFinancialTotalsDto {
  totalCollected: number;
  totalOutstandingBalance: number;
  overdueBalance: number;
  dueNowBalance?: number;
  outstandingDueBalance?: number;
  upcomingBalance: number;
  futureUpcomingBalance?: number;
  suspendedBalance: number;
  pendingClaimsCount: number;
  pendingClaimsAmount: number;
  obligations: DashboardObligationCountsDto;
}

export interface DashboardMonthlyTrendPointDto {
  billingYear: number;
  billingMonth: number;
  monthKey: string;
  expectedAmount: number;
  collectedAmount: number;
  outstandingAmount: number;
}

export interface LandlordRecentFinancialActivityDto {
  id: string;
  leaseId: string;
  renterName: string;
  propertyTitle: string;
  amount: number;
  status: LandlordPaymentStatus;
  paymentType: string;
  paymentMethod: string | null;
  paidDate: string | null;
  createdAt: string;
  expiresAt: string | null;
  expiredAt: string | null;
  failureReason: string | null;
  coveredMonths: LandlordCoveredMonthDto[];
}

export interface LandlordDashboardStatsDto {
  properties: {
    total: number;
    available: number;
    occupied: number;
    inactive: number;
  };
  leases: {
    total: number;
    active: number;
    pending: number;
  };
  schedules: {
    pending: number;
    confirmed: number;
  };
  debtReports: {
    total: number;
    actionable: number;
  };
  propertyGroups: {
    total: number;
  };
  financials?: {
    summary: DashboardFinancialTotalsDto;
    monthlyTrend: DashboardMonthlyTrendPointDto[];
    recentActivity: LandlordRecentFinancialActivityDto[];
  };
}

export async function getLandlordDashboardStats(): Promise<LandlordDashboardStatsDto> {
  const response = await api.get<{ data: LandlordDashboardStatsDto }>(
    "/api/landlord/dashboard/stats",
  );
  return response.data.data;
}
