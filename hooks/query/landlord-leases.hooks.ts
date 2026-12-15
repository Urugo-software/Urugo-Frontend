import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createLandlordLease,
  extendLandlordLease,
  getLandlordLease,
  listLandlordLeases,
  updateLandlordLeaseStatus,
  type CreateLandlordLeasePayload,
  type ExtendLandlordLeasePayload,
} from "@/api/landlord-leases.api";
import type { LandlordRenterLeaseStatus } from "@/api/landlord-renters.api";
import { landlordPropertyKeys } from "@/services/landlord-properties.service";
import { landlordRenterKeys } from "@/services/landlord-renters.service";
import { leaseAgreementKeys } from "@/hooks/query/lease-agreements.hooks";
import { landlordPaymentKeys } from "@/hooks/query/landlord-payments.hooks";

export const landlordLeaseKeys = {
  all: ["landlord-leases"] as const,
  list: (params: Parameters<typeof listLandlordLeases>[0]) =>
    [...landlordLeaseKeys.all, "list", params] as const,
  detail: (leaseId: string) =>
    [...landlordLeaseKeys.all, "detail", leaseId] as const,
};

export function useLandlordLeases(
  params: Parameters<typeof listLandlordLeases>[0] = { page: 1, limit: 50 },
  enabled = true,
) {
  return useQuery({
    queryKey: landlordLeaseKeys.list(params),
    queryFn: () => listLandlordLeases(params),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 20_000,
  });
}

export function useLandlordLease(leaseId: string, enabled = true) {
  return useQuery({
    queryKey: landlordLeaseKeys.detail(leaseId),
    queryFn: () => getLandlordLease(leaseId),
    enabled: Boolean(leaseId) && enabled,
    staleTime: 20_000,
  });
}

export function useCreateLandlordLease() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      payload,
      idempotencyKey,
    }: {
      payload: CreateLandlordLeasePayload;
      idempotencyKey: string;
    }) => createLandlordLease(payload, idempotencyKey),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: landlordLeaseKeys.all }),
        client.invalidateQueries({ queryKey: landlordRenterKeys.all }),
        client.invalidateQueries({ queryKey: landlordPropertyKeys.all }),
        client.invalidateQueries({ queryKey: landlordPropertyKeys.units }),
        client.invalidateQueries({ queryKey: leaseAgreementKeys.all }),
      ]);
    },
  });
}

export function useUpdateLandlordLeaseStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      leaseId,
      status,
      notes,
    }: {
      leaseId: string;
      status: LandlordRenterLeaseStatus;
      notes?: string;
    }) => updateLandlordLeaseStatus(leaseId, { status, notes }),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: landlordLeaseKeys.all }),
        client.invalidateQueries({ queryKey: landlordRenterKeys.all }),
        client.invalidateQueries({ queryKey: landlordPropertyKeys.all }),
        client.invalidateQueries({ queryKey: landlordPropertyKeys.units }),
        client.invalidateQueries({ queryKey: leaseAgreementKeys.all }),
        client.invalidateQueries({ queryKey: landlordPaymentKeys.obligationsAll }),
      ]);
    },
  });
}

export function useExtendLandlordLease() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      leaseId,
      payload,
    }: {
      leaseId: string;
      payload: ExtendLandlordLeasePayload;
    }) => extendLandlordLease(leaseId, payload),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: landlordLeaseKeys.all }),
        client.invalidateQueries({ queryKey: landlordRenterKeys.all }),
        client.invalidateQueries({ queryKey: landlordPropertyKeys.all }),
        client.invalidateQueries({ queryKey: landlordPropertyKeys.units }),
        client.invalidateQueries({ queryKey: leaseAgreementKeys.all }),
        client.invalidateQueries({ queryKey: landlordPaymentKeys.obligationsAll }),
      ]);
    },
  });
}

export function useExtendLandlordLease() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      leaseId,
      payload,
    }: {
      leaseId: string;
      payload: ExtendLandlordLeasePayload;
    }) => extendLandlordLease(leaseId, payload),
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: landlordLeaseKeys.all }),
        client.invalidateQueries({ queryKey: landlordRenterKeys.all }),
        client.invalidateQueries({ queryKey: landlordPropertyKeys.all }),
        client.invalidateQueries({ queryKey: landlordPropertyKeys.units }),
        client.invalidateQueries({ queryKey: leaseAgreementKeys.all }),
      ]);
    },
  });
}
