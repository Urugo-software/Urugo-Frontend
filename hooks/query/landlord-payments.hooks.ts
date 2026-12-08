import { useQuery } from "@tanstack/react-query";
import {
  listLandlordPayments,
  type LandlordPaymentListParams,
} from "@/api/landlord-payments.api";

export const landlordPaymentKeys = {
  all: ["landlord-payments"] as const,
  list: (params: LandlordPaymentListParams) =>
    [...landlordPaymentKeys.all, "list", params] as const,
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
