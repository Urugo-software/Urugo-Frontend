import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  correctLandlordDebtReport,
  createLandlordDebtReport,
  disputeRenterDebtReport,
  getLandlordDebtReport,
  getRenterDebtReport,
  listLandlordDebtReports,
  listRenterDebtReports,
  settleLandlordDebtReport,
  withdrawLandlordDebtReport,
  type CorrectLandlordDebtReportPayload,
  type CreateLandlordDebtReportPayload,
  type DebtReportListParams,
  type DisputeRenterDebtReportPayload,
} from "@/api/renter-history.api";
import { landlordDashboardKeys } from "@/hooks/query/landlord-dashboard.hooks";
import { landlordLeaseKeys } from "@/hooks/query/landlord-leases.hooks";
import { landlordRenterKeys } from "@/services/landlord-renters.service";

export const renterHistoryKeys = {
  all: ["renter-history"] as const,
  landlordLists: () => [...renterHistoryKeys.all, "landlord", "list"] as const,
  landlordList: (params: DebtReportListParams) =>
    [...renterHistoryKeys.landlordLists(), params] as const,
  landlordDetail: (reportId: string) =>
    [...renterHistoryKeys.all, "landlord", "detail", reportId] as const,
  renterLists: () => [...renterHistoryKeys.all, "renter", "list"] as const,
  renterList: (params: DebtReportListParams) =>
    [...renterHistoryKeys.renterLists(), params] as const,
  renterDetail: (reportId: string) =>
    [...renterHistoryKeys.all, "renter", "detail", reportId] as const,
};

function useInvalidateRenterHistory() {
  const client = useQueryClient();
  return async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: renterHistoryKeys.all }),
      client.invalidateQueries({ queryKey: landlordRenterKeys.all }),
      client.invalidateQueries({ queryKey: landlordLeaseKeys.all }),
      client.invalidateQueries({ queryKey: landlordDashboardKeys.stats }),
    ]);
  };
}

export function useLandlordDebtReports(params: DebtReportListParams) {
  return useQuery({
    queryKey: renterHistoryKeys.landlordList(params),
    queryFn: () => listLandlordDebtReports(params),
    placeholderData: keepPreviousData,
    staleTime: 20_000,
  });
}

export function useLandlordDebtReport(reportId: string) {
  return useQuery({
    queryKey: renterHistoryKeys.landlordDetail(reportId),
    queryFn: () => getLandlordDebtReport(reportId),
    enabled: Boolean(reportId),
    staleTime: 20_000,
  });
}

export function useCreateLandlordDebtReport() {
  const invalidate = useInvalidateRenterHistory();
  return useMutation({
    mutationFn: (payload: CreateLandlordDebtReportPayload) =>
      createLandlordDebtReport(payload),
    onSuccess: invalidate,
  });
}

export function useCorrectLandlordDebtReport() {
  const invalidate = useInvalidateRenterHistory();
  return useMutation({
    mutationFn: ({
      reportId,
      payload,
    }: {
      reportId: string;
      payload: CorrectLandlordDebtReportPayload;
    }) => correctLandlordDebtReport(reportId, payload),
    onSuccess: invalidate,
  });
}

export function useWithdrawLandlordDebtReport() {
  const invalidate = useInvalidateRenterHistory();
  return useMutation({
    mutationFn: ({ reportId, reason }: { reportId: string; reason?: string }) =>
      withdrawLandlordDebtReport(reportId, reason),
    onSuccess: invalidate,
  });
}

export function useSettleLandlordDebtReport() {
  const invalidate = useInvalidateRenterHistory();
  return useMutation({
    mutationFn: ({
      reportId,
      settlementNotes,
    }: {
      reportId: string;
      settlementNotes?: string;
    }) => settleLandlordDebtReport(reportId, settlementNotes),
    onSuccess: invalidate,
  });
}

export function useRenterDebtReports(params: DebtReportListParams) {
  return useQuery({
    queryKey: renterHistoryKeys.renterList(params),
    queryFn: () => listRenterDebtReports(params),
    placeholderData: keepPreviousData,
    staleTime: 20_000,
  });
}

export function useRenterDebtReport(reportId: string) {
  return useQuery({
    queryKey: renterHistoryKeys.renterDetail(reportId),
    queryFn: () => getRenterDebtReport(reportId),
    enabled: Boolean(reportId),
    staleTime: 20_000,
  });
}

export function useDisputeRenterDebtReport() {
  const invalidate = useInvalidateRenterHistory();
  return useMutation({
    mutationFn: ({
      reportId,
      payload,
    }: {
      reportId: string;
      payload: DisputeRenterDebtReportPayload;
    }) => disputeRenterDebtReport(reportId, payload),
    onSuccess: invalidate,
  });
}
