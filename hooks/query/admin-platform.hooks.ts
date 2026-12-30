"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api/admin-platform.api";

export function useLiveAdminUsersQuery(params: Parameters<typeof api.listAdminUsers>[0]) {
  return useQuery({
    queryKey: ["admin-live", "users", params],
    queryFn: () => api.listAdminUsers(params),
    staleTime: 10_000,
    placeholderData: (prev) => prev,
  });
}

export function useLiveAdminUserStatsQuery() {
  return useQuery({
    queryKey: ["admin-live", "user-stats"],
    queryFn: api.getAdminUserStats,
    staleTime: 30_000,
  });
}

export function useLiveAdminUserDetailQuery(userId: string) {
  return useQuery({
    queryKey: ["admin-live", "user", userId],
    queryFn: () => api.getAdminUserDetail(userId),
    enabled: Boolean(userId),
  });
}

export function useAdminBanUserMutation(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) => api.banAdminUser(userId, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-live", "users"] });
      void qc.invalidateQueries({ queryKey: ["admin-live", "user", userId] });
      void qc.invalidateQueries({ queryKey: ["admin-live", "user-stats"] });
    },
  });
}

export function useAdminUnbanUserMutation(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.unbanAdminUser(userId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-live", "users"] });
      void qc.invalidateQueries({ queryKey: ["admin-live", "user", userId] });
      void qc.invalidateQueries({ queryKey: ["admin-live", "user-stats"] });
    },
  });
}

export function useLiveAdminPropertiesQuery(params: Parameters<typeof api.listAdminProperties>[0]) {
  return useQuery({
    queryKey: ["admin-live", "properties", params],
    queryFn: () => api.listAdminProperties(params),
    staleTime: 10_000,
    placeholderData: (prev) => prev,
  });
}

export function useLiveAdminPropertyDetailQuery(propertyId: string) {
  return useQuery({
    queryKey: ["admin-live", "property", propertyId],
    queryFn: () => api.getAdminPropertyDetail(propertyId),
    enabled: Boolean(propertyId),
  });
}

export function useToggleAdminPropertyMutation(propertyId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.toggleAdminPropertyActive(propertyId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-live", "properties"] });
      void qc.invalidateQueries({ queryKey: ["admin-live", "property", propertyId] });
    },
  });
}

export function useLiveAdminAuditLogsQuery(params: Parameters<typeof api.listAdminAuditLogs>[0]) {
  return useQuery({
    queryKey: ["admin-live", "audit-logs", params],
    queryFn: () => api.listAdminAuditLogs(params),
    staleTime: 10_000,
    placeholderData: (prev) => prev,
  });
}

export function useLiveAdminSettingsQuery() {
  return useQuery({
    queryKey: ["admin-live", "settings"],
    queryFn: api.listAdminSystemSettings,
  });
}

export function useUpdateAdminSettingsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (items: Array<{ key: string; value: string }>) => api.updateAdminSystemSettings(items),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["admin-live", "settings"] });
      void qc.invalidateQueries({ queryKey: ["admin-live", "audit-logs"] });
    },
  });
}

export function useLiveAdminOverviewQuery() {
  return useQuery({
    queryKey: ["admin-live", "overview"],
    queryFn: api.fetchLiveAdminOverview,
    staleTime: 30_000,
  });
}

export function useLiveAdminAnalyticsQuery(range: "30d" | "90d" | "6m") {
  return useQuery({
    queryKey: ["admin-live", "analytics", range],
    queryFn: () => api.fetchLiveAdminAnalytics(range),
    staleTime: 30_000,
  });
}

export function useLiveAdminAnalyticsReportQuery(range: "30d" | "90d" | "6m" | "12m") {
  return useQuery({
    queryKey: ["admin-live", "analytics-report", range],
    queryFn: () => api.fetchLiveAdminAnalyticsReport(range),
    staleTime: 30_000,
  });
}

export function useLiveAdminLeasesQuery(params: Parameters<typeof api.listLiveAdminLeases>[0]) {
  return useQuery({
    queryKey: ["admin-live", "leases", params],
    queryFn: () => api.listLiveAdminLeases(params),
    placeholderData: (prev) => prev,
  });
}

export function useLiveAdminLeaseDetailQuery(leaseId: string) {
  return useQuery({
    queryKey: ["admin-live", "lease", leaseId],
    queryFn: () => api.getLiveAdminLeaseDetail(leaseId),
    enabled: Boolean(leaseId),
  });
}

export function useLiveAdminPaymentsQuery(params: Parameters<typeof api.listLiveAdminPayments>[0]) {
  return useQuery({
    queryKey: ["admin-live", "payments", params],
    queryFn: () => api.listLiveAdminPayments(params),
    placeholderData: (prev) => prev,
  });
}

export function useLiveAdminPaymentDetailQuery(paymentId: string) {
  return useQuery({
    queryKey: ["admin-live", "payment", paymentId],
    queryFn: () => api.getLiveAdminPaymentDetail(paymentId),
    enabled: Boolean(paymentId),
  });
}

export function useLiveAdminRenterHistoryQuery(params: Parameters<typeof api.listLiveAdminRenterHistory>[0]) {
  return useQuery({
    queryKey: ["admin-live", "renter-history", params],
    queryFn: () => api.listLiveAdminRenterHistory(params),
    placeholderData: (prev) => prev,
  });
}

export function useLiveAdminRenterHistoryDetailQuery(reportId: string) {
  return useQuery({
    queryKey: ["admin-live", "renter-history", reportId],
    queryFn: () => api.getLiveAdminRenterHistoryDetail(reportId),
    enabled: Boolean(reportId),
  });
}

export function useLiveAdminNotificationsQuery(
  params: Parameters<typeof api.listLiveAdminNotifications>[0],
  enabled = true,
) {
  return useQuery({
    queryKey: ["admin-live", "notifications", params],
    queryFn: () => api.listLiveAdminNotifications(params),
    enabled,
    staleTime: 15_000,
  });
}

export function useMarkLiveAdminNotificationReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.markLiveAdminNotificationRead(id),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["admin-live", "notifications"] }),
  });
}

export function useMarkAllLiveAdminNotificationsReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.markAllLiveAdminNotificationsRead,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["admin-live", "notifications"] }),
  });
}
