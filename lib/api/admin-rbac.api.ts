import api from "@/lib/axios";
import type { PaginationDto } from "./admin-platform.api";

export interface PlatformPermissionActionDto {
  id: string;
  action: string;
  kind: "view" | "action";
}

export interface PlatformPermissionGroupDto {
  module: string;
  permissions: PlatformPermissionActionDto[];
}

export interface PlatformPermissionCatalogDto {
  permissions: string[];
  groups: PlatformPermissionGroupDto[];
}

export interface PlatformRoleDto {
  id: string;
  key: string;
  name: string;
  description: string | null;
  scope: "PLATFORM";
  isSystem: boolean;
  isSuperAdmin: boolean;
  isProtected: boolean;
  isActive: boolean;
  permissions: string[];
  assignedCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformRoleDetailDto extends Omit<PlatformRoleDto, "assignedCount"> {
  assignedUsers: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    isActive: boolean;
    banned: boolean | null;
    assignedAt: string;
  }>;
}

export interface PlatformStaffAssignedRoleDto {
  id: string;
  key: string;
  name: string;
  isSystem: boolean;
  isSuperAdmin: boolean;
  isActive: boolean;
  assignedAt: string;
}

export interface PlatformStaffMemberDto {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  role: string;
  isActive: boolean;
  banned: boolean;
  lastLogin: string | null;
  createdAt: string;
  isSuperAdmin: boolean;
  effectivePermissions: string[];
  assignedRoles: PlatformStaffAssignedRoleDto[];
}

export async function getPlatformPermissionCatalog(): Promise<PlatformPermissionCatalogDto> {
  const res = await api.get<{ data: PlatformPermissionCatalogDto }>("/api/admin/rbac/permissions");
  return res.data.data;
}

export async function listPlatformRoles(): Promise<PlatformRoleDto[]> {
  const res = await api.get<{ data: PlatformRoleDto[] }>("/api/admin/rbac/roles");
  return res.data.data;
}

export async function getPlatformRoleDetail(roleId: string): Promise<PlatformRoleDetailDto> {
  const res = await api.get<{ data: PlatformRoleDetailDto }>(
    `/api/admin/rbac/roles/${encodeURIComponent(roleId)}`,
  );
  return res.data.data;
}

export async function createPlatformRole(payload: {
  key: string;
  name: string;
  description?: string;
  permissions?: string[];
}) {
  const res = await api.post<{ data: { id: string; key: string; name: string; permissions: string[] } }>(
    "/api/admin/rbac/roles",
    payload,
  );
  return res.data.data;
}

export async function updatePlatformRole(
  roleId: string,
  payload: { name?: string; description?: string | null },
) {
  const res = await api.patch<{ data: { id: string; key: string; name: string } }>(
    `/api/admin/rbac/roles/${encodeURIComponent(roleId)}`,
    payload,
  );
  return res.data.data;
}

export async function setPlatformRoleStatus(roleId: string, isActive: boolean) {
  const res = await api.patch<{
    data: { id: string; key: string; isActive: boolean; sessionsInvalidated: boolean; affectedUsers: number };
  }>(`/api/admin/rbac/roles/${encodeURIComponent(roleId)}/status`, { isActive });
  return res.data.data;
}

export async function replacePlatformRolePermissions(roleId: string, permissions: string[]) {
  const res = await api.put<{
    data: {
      roleId: string;
      key: string;
      permissions: string[];
      addedPermissions: string[];
      removedPermissions: string[];
      sessionsInvalidated: boolean;
      affectedUsers: number;
    };
  }>(`/api/admin/rbac/roles/${encodeURIComponent(roleId)}/permissions`, { permissions });
  return res.data.data;
}

export async function listPlatformStaff(params: {
  search?: string;
  roleKey?: string;
  page?: number;
  limit?: number;
}): Promise<{ items: PlatformStaffMemberDto[]; pagination: PaginationDto }> {
  const res = await api.get<{
    data: { items: PlatformStaffMemberDto[]; pagination: PaginationDto };
  }>("/api/admin/rbac/staff", { params });
  return res.data.data;
}

export async function assignPlatformStaffRole(userId: string, roleKey: string) {
  const res = await api.post<{ data: { userId: string; roleKey: string; sessionsInvalidated: boolean } }>(
    `/api/admin/rbac/staff/${encodeURIComponent(userId)}/roles`,
    { roleKey },
  );
  return res.data.data;
}

export async function revokePlatformStaffRole(userId: string, roleKey: string) {
  const res = await api.delete<{ data: { userId: string; roleKey: string } }>(
    `/api/admin/rbac/staff/${encodeURIComponent(userId)}/roles/${encodeURIComponent(roleKey)}`,
  );
  return res.data.data;
}
