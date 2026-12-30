"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api/admin-rbac.api";
import { AUTH_SESSION_QUERY_KEY } from "@/services/auth.service";

export const ADMIN_RBAC_KEY = ["admin-rbac"] as const;

export function usePlatformPermissionCatalogQuery(enabled = true) {
  return useQuery({
    queryKey: [...ADMIN_RBAC_KEY, "permissions"],
    queryFn: api.getPlatformPermissionCatalog,
    enabled,
    staleTime: 5 * 60_000,
  });
}

export function usePlatformRolesQuery(enabled = true) {
  return useQuery({
    queryKey: [...ADMIN_RBAC_KEY, "roles"],
    queryFn: api.listPlatformRoles,
    enabled,
    staleTime: 15_000,
  });
}

export function usePlatformRoleDetailQuery(roleId: string | null) {
  return useQuery({
    queryKey: [...ADMIN_RBAC_KEY, "role", roleId],
    queryFn: () => api.getPlatformRoleDetail(roleId!),
    enabled: Boolean(roleId),
  });
}

export function usePlatformStaffQuery(params: Parameters<typeof api.listPlatformStaff>[0]) {
  return useQuery({
    queryKey: [...ADMIN_RBAC_KEY, "staff", params],
    queryFn: () => api.listPlatformStaff(params),
    placeholderData: (prev) => prev,
    staleTime: 15_000,
  });
}

export function useCreatePlatformRoleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createPlatformRole,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ADMIN_RBAC_KEY });
      void qc.invalidateQueries({ queryKey: ["admin-live", "audit-logs"] });
    },
  });
}

export function useUpdatePlatformRoleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, payload }: { roleId: string; payload: { name?: string; description?: string | null } }) =>
      api.updatePlatformRole(roleId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ADMIN_RBAC_KEY });
      void qc.invalidateQueries({ queryKey: ["admin-live", "audit-logs"] });
    },
  });
}

export function useSetPlatformRoleStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, isActive }: { roleId: string; isActive: boolean }) =>
      api.setPlatformRoleStatus(roleId, isActive),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ADMIN_RBAC_KEY });
      void qc.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: ["admin-live", "audit-logs"] });
    },
  });
}

export function useReplacePlatformRolePermissionsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, permissions }: { roleId: string; permissions: string[] }) =>
      api.replacePlatformRolePermissions(roleId, permissions),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ADMIN_RBAC_KEY });
      void qc.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: ["admin-live", "audit-logs"] });
    },
  });
}

export function useAssignPlatformStaffRoleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, roleKey }: { userId: string; roleKey: string }) =>
      api.assignPlatformStaffRole(userId, roleKey),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ADMIN_RBAC_KEY });
      void qc.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: ["admin-live", "audit-logs"] });
    },
  });
}

export function useRevokePlatformStaffRoleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, roleKey }: { userId: string; roleKey: string }) =>
      api.revokePlatformStaffRole(userId, roleKey),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ADMIN_RBAC_KEY });
      void qc.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
      void qc.invalidateQueries({ queryKey: ["admin-live", "audit-logs"] });
    },
  });
}
