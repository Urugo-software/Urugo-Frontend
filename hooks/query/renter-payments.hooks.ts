"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  cancelRenterPayment,
  getRenterDashboardStats,
  initiateRenterPayment,
  listRenterLeaseObligations,
  listRenterLeases,
  listRenterPayments,
  type InitiateRenterPaymentPayload,
} from "@/lib/api/renter-payments.api";

export function useRenterDashboardStatsQuery() {
  return useQuery({
    queryKey: ["renter-dashboard-stats"],
    queryFn: getRenterDashboardStats,
    staleTime: 20_000,
  });
}

export function useRenterLeasesQuery() {
  return useQuery({
    queryKey: ["renter-leases-live"],
    queryFn: listRenterLeases,
  });
}

export function useRenterLeaseObligationsQuery(leaseId: string | null) {
  return useQuery({
    queryKey: ["renter-lease-obligations", leaseId],
    queryFn: () => listRenterLeaseObligations(leaseId!),
    enabled: Boolean(leaseId),
  });
}

export function useRenterPaymentsQuery(
  page = 1,
  leaseId?: string | null,
  enabled = true,
) {
  return useQuery({
    queryKey: ["renter-payments-live", page, leaseId ?? "ALL"],
    queryFn: () => listRenterPayments({ page, leaseId: leaseId ?? undefined }),
    enabled,
  });
}

export function useInitiateRenterPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: InitiateRenterPaymentPayload) =>
      initiateRenterPayment(payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["renter-payments-live"] });
      queryClient.invalidateQueries({ queryKey: ["renter-dashboard-stats"] });
      queryClient.invalidateQueries({
        queryKey: ["renter-lease-obligations", variables.leaseId],
      });
    },
  });
}

export function useCancelRenterPaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: string; reason?: string }) =>
      cancelRenterPayment(paymentId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["renter-payments-live"] });
      queryClient.invalidateQueries({ queryKey: ["renter-lease-obligations"] });
      queryClient.invalidateQueries({ queryKey: ["renter-dashboard-stats"] });
    },
  });
}
