"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getModerationReportDetail,
  listModerationReports,
  restoreModeratedProperty,
  submitModerationDecision,
  type ApiModerationDecisionAction,
  type ListModerationReportsParams,
} from "@/lib/api/admin-moderation.api";

export const MODERATION_REPORTS_KEY = ["admin-moderation", "reports"] as const;
export const moderationReportDetailKey = (reportId: string) =>
  ["admin-moderation", "report", reportId] as const;

export function useModerationReportsQuery(params: ListModerationReportsParams) {
  return useQuery({
    queryKey: [...MODERATION_REPORTS_KEY, params],
    queryFn: () => listModerationReports(params),
    staleTime: 10_000,
    placeholderData: (prev) => prev,
  });
}

export function useModerationReportDetailQuery(reportId: string) {
  return useQuery({
    queryKey: moderationReportDetailKey(reportId),
    queryFn: () => getModerationReportDetail(reportId),
    enabled: Boolean(reportId),
  });
}

export function useModerationDecisionMutation(reportId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { action: ApiModerationDecisionAction; reason: string }) =>
      submitModerationDecision(reportId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: MODERATION_REPORTS_KEY });
      void qc.invalidateQueries({ queryKey: moderationReportDetailKey(reportId) });
    },
    onError: () => {
      // Refresh authoritative state on conflicts (409) or race conditions.
      void qc.invalidateQueries({ queryKey: MODERATION_REPORTS_KEY });
      void qc.invalidateQueries({ queryKey: moderationReportDetailKey(reportId) });
    },
  });
}

export function useRestoreModeratedPropertyMutation(reportId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { propertyId: string; reason: string; sourceReportId?: string }) =>
      restoreModeratedProperty(input.propertyId, {
        reason: input.reason,
        sourceReportId: input.sourceReportId,
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: MODERATION_REPORTS_KEY });
      void qc.invalidateQueries({ queryKey: moderationReportDetailKey(reportId) });
    },
    onError: () => {
      void qc.invalidateQueries({ queryKey: MODERATION_REPORTS_KEY });
      void qc.invalidateQueries({ queryKey: moderationReportDetailKey(reportId) });
    },
  });
}
