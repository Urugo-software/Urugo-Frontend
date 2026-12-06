import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createLandlordLease,
  listLandlordLeases,
  type CreateLandlordLeasePayload,
} from "@/api/landlord-leases.api";
import { landlordPropertyKeys } from "@/services/landlord-properties.service";
import { landlordRenterKeys } from "@/services/landlord-renters.service";

export const landlordLeaseKeys = {
  all: ["landlord-leases"] as const,
  list: (params: Parameters<typeof listLandlordLeases>[0]) =>
    [...landlordLeaseKeys.all, "list", params] as const,
};

export function useLandlordLeases(
  params: Parameters<typeof listLandlordLeases>[0] = { page: 1, limit: 50 },
  enabled = true,
) {
  return useQuery({
    queryKey: landlordLeaseKeys.list(params),
    queryFn: () => listLandlordLeases(params),
    enabled,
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
      ]);
    },
  });
}
