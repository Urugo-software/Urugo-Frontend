import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { LandlordRenterListParams } from "@/api/landlord-renters.api";
import {
  getLandlordRenterDetails,
  landlordRenterKeys,
  listLandlordRenters,
} from "@/services/landlord-renters.service";
import { getLandlordRenterErrorStatus } from "@/utils/landlord-renter-error";

function shouldRetry(failureCount: number, error: unknown): boolean {
  const status = getLandlordRenterErrorStatus(error);
  if (status !== undefined && status >= 400 && status < 500) {
    return (status === 408 || status === 429) && failureCount < 2;
  }
  return failureCount < 2;
}

export function useLandlordRenters(params: LandlordRenterListParams) {
  return useQuery({
    queryKey: landlordRenterKeys.list(params),
    queryFn: () => listLandlordRenters(params),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    retry: shouldRetry,
  });
}

export function useLandlordRenter(renterId: string) {
  return useQuery({
    queryKey: landlordRenterKeys.detail(renterId),
    queryFn: () => getLandlordRenterDetails(renterId),
    enabled: Boolean(renterId),
    staleTime: 30_000,
    retry: shouldRetry,
  });
}
