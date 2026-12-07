import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { decideViewing, landlordViewingKeys, listLandlordViewings } from "@/services/landlord-viewings.service";
import type { ViewingDecision } from "@/api/landlord-viewings.api";

export function useLandlordViewings(
  params: { page: number; limit: number; status?: "Pending" | "Confirmed" | "Passed" | "Rescheduled" | "Rejected"; search?: string },
  options: { enabled?: boolean; refetchInterval?: number } = {},
) {
  return useQuery({
    queryKey: landlordViewingKeys.list(params),
    queryFn: () => listLandlordViewings(params),
    enabled: options.enabled ?? true,
    refetchInterval: options.refetchInterval,
    staleTime: 30_000,
  });
}

export function useDecideLandlordViewing() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; decision: ViewingDecision }) => decideViewing(input.id, input.decision),
    onSuccess: () => client.invalidateQueries({ queryKey: landlordViewingKeys.all }),
  });
}
