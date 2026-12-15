import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  activateLandlordPaymentDestination,
  createLandlordPaymentDestination,
  deactivateLandlordPaymentDestination,
  listLandlordPaymentDestinations,
  resendLandlordPaymentDestinationOtp,
  revokeLandlordPaymentDestination,
  updateLandlordPaymentDestination,
  verifyLandlordPaymentDestination,
  type CreatePaymentDestinationPayload,
  type UpdatePaymentDestinationPayload,
} from "@/api/landlord-payment-destinations.api";

export const landlordPaymentDestinationKeys = {
  all: ["landlord-payment-destinations"] as const,
};

export function useLandlordPaymentDestinations(enabled = true) {
  return useQuery({
    queryKey: landlordPaymentDestinationKeys.all,
    queryFn: listLandlordPaymentDestinations,
    enabled,
    staleTime: 15_000,
  });
}

export function useCreatePaymentDestination() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePaymentDestinationPayload) =>
      createLandlordPaymentDestination(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: landlordPaymentDestinationKeys.all });
    },
  });
}

export function useUpdatePaymentDestination() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdatePaymentDestinationPayload }) =>
      updateLandlordPaymentDestination(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: landlordPaymentDestinationKeys.all });
    },
  });
}

export function useVerifyPaymentDestination() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, code }: { id: string; code: string }) =>
      verifyLandlordPaymentDestination(id, code),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: landlordPaymentDestinationKeys.all });
    },
  });
}

export function useResendPaymentDestinationOtp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resendLandlordPaymentDestinationOtp(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: landlordPaymentDestinationKeys.all });
    },
  });
}

export function useActivatePaymentDestination() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => activateLandlordPaymentDestination(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: landlordPaymentDestinationKeys.all });
    },
  });
}

export function useDeactivatePaymentDestination() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      deactivateLandlordPaymentDestination(id, reason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: landlordPaymentDestinationKeys.all });
    },
  });
}

export function useRevokePaymentDestination() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      revokeLandlordPaymentDestination(id, reason),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: landlordPaymentDestinationKeys.all });
    },
  });
}
