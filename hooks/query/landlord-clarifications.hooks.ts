"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  listLandlordClarifications,
  respondToLandlordClarification,
} from "@/lib/api/landlord-clarifications.api";

export const LANDLORD_CLARIFICATIONS_KEY = ["landlord", "clarifications"] as const;

export function useLandlordClarificationsQuery(enabled = true) {
  return useQuery({
    queryKey: LANDLORD_CLARIFICATIONS_KEY,
    queryFn: listLandlordClarifications,
    staleTime: 15_000,
    enabled,
  });
}

export function useRespondToClarificationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      clarificationId: string;
      response: string;
      files?: readonly File[];
    }) =>
      respondToLandlordClarification(input.clarificationId, {
        response: input.response,
        files: input.files,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: LANDLORD_CLARIFICATIONS_KEY });
    },
    onError: () => {
      // Refresh authoritative state on conflict (409) or expiration races.
      void qc.invalidateQueries({ queryKey: LANDLORD_CLARIFICATIONS_KEY });
    },
  });
}
