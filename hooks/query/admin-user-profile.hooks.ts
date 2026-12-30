"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api/admin-user-profile.api";

export function useAdminUserFullProfileQuery(userId: string) {
  return useQuery({
    queryKey: ["admin-live", "user-profile", userId],
    queryFn: () => api.getAdminUserFullProfile(userId),
    enabled: Boolean(userId),
  });
}

export function useAdminUserCommunicationsQuery(userId: string, enabled = true) {
  return useQuery({
    queryKey: ["admin-live", "user-communications", userId],
    queryFn: () => api.listAdminUserCommunications(userId),
    enabled: Boolean(userId) && enabled,
  });
}

export function useSendAdminUserMessageMutation(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof api.sendAdminUserMessage>[1]) =>
      api.sendAdminUserMessage(userId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-live", "user-communications", userId] });
      void qc.invalidateQueries({ queryKey: ["admin-live", "user-profile", userId] });
      void qc.invalidateQueries({ queryKey: ["admin-live", "audit-logs"] });
    },
    onError: () => {
      void qc.invalidateQueries({ queryKey: ["admin-live", "user-communications", userId] });
      void qc.invalidateQueries({ queryKey: ["admin-live", "user-profile", userId] });
    },
  });
}
