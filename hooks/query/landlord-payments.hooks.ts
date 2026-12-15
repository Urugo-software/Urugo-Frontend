import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { landlordDashboardKeys } from "@/hooks/query/landlord-dashboard.hooks";
import {
  confirmLandlordPayment,
  listLandlordLeaseObligations,
  listLandlordPayments,
  recordLandlordOfflinePayment,
  rejectLandlordPayment,
  type LandlordPaymentListParams,
  type RecordOfflineRentPaymentPayload,
} from "@/api/landlord-payments.api";

export const landlordPaymentKeys = {
  all: ["landlord-payments"] as const,
  list: (params: LandlordPaymentListParams) =>
    [...landlordPaymentKeys.all, "list", params] as const,
  obligationsAll: ["landlord-lease-obligations"] as const,
  obligations: (leaseId: string) =>
    ["landlord-lease-obligations", leaseId] as const,
};

export function useLandlordPayments(
  params: LandlordPaymentListParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: landlordPaymentKeys.list(params),
    queryFn: () => listLandlordPayments(params),
    enabled,
    staleTime: 20_000,
  });
}

export function useLandlordLeaseObligations(
  leaseId: string | null | undefined,
  enabled = true,
) {
  return useQuery({
    queryKey: landlordPaymentKeys.obligations(leaseId ?? ""),
    queryFn: () => listLandlordLeaseObligations(leaseId!),
    enabled: Boolean(leaseId) && enabled,
    staleTime: 20_000,
  });
}

export function useRecordOfflinePaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RecordOfflineRentPaymentPayload) =>
      recordLandlordOfflinePayment(payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: landlordPaymentKeys.all });
      queryClient.invalidateQueries({
        queryKey: landlordPaymentKeys.obligations(variables.leaseId),
      });
      queryClient.invalidateQueries({ queryKey: landlordDashboardKeys.stats });
    },
  });
}

export function useConfirmLandlordPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ paymentId, notes }: { paymentId: string; notes?: string }) =>
      confirmLandlordPayment(paymentId, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: landlordPaymentKeys.all });
      queryClient.invalidateQueries({ queryKey: landlordPaymentKeys.obligationsAll });
      queryClient.invalidateQueries({ queryKey: landlordDashboardKeys.stats });
    },
  });
}

export function useRejectLandlordPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: string; reason?: string }) =>
      rejectLandlordPayment(paymentId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: landlordPaymentKeys.all });
      queryClient.invalidateQueries({ queryKey: landlordPaymentKeys.obligationsAll });
      queryClient.invalidateQueries({ queryKey: landlordDashboardKeys.stats });
    },
  });
}
