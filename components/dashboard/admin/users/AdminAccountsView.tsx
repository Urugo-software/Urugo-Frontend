"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  usePlatformPermissionCatalogQuery,
  usePlatformRolesQuery,
} from "@/hooks/query/admin-rbac.hooks";
import type { PlatformRoleDto, PlatformStaffMemberDto } from "@/lib/api/admin-rbac.api";
import { AdminShellSection } from "../shared/AdminShellSection";
import { AdminStaffTable } from "../rbac/AdminStaffTable";
import { AdminStaffDetailModal } from "../rbac/AdminStaffDetailModal";
import { AdminAssignRoleModal } from "../rbac/AdminAssignRoleModal";
import { AdminRolesTable } from "../rbac/AdminRolesTable";
import { AdminRoleFormModal } from "../rbac/AdminRoleFormModal";
import { AdminRolePermissionsModal } from "../rbac/AdminRolePermissionsModal";

export function AdminAccountsView() {
  const t = useTranslations("admin.rbac");
  const [tab, setTab] = useState<"staff" | "roles">("staff");
  const [selectedStaff, setSelectedStaff] = useState<PlatformStaffMemberDto | null>(null);
  const [assignState, setAssignState] = useState<{ open: boolean; member: PlatformStaffMemberDto | null }>({
    open: false,
    member: null,
  });
  const [roleFormState, setRoleFormState] = useState<{ open: boolean; role: PlatformRoleDto | null }>({
    open: false,
    role: null,
  });
  const [permRole, setPermRole] = useState<PlatformRoleDto | null>(null);

  const rolesQuery = usePlatformRolesQuery();
  const catalogQuery = usePlatformPermissionCatalogQuery();
  const roles = rolesQuery.data ?? [];
  const groups = catalogQuery.data?.groups ?? [];

  return (
    <AdminShellSection title={t("title")} description={t("description")}>
      <div className="flex border-b border-line">
        {(["staff", "roles"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`cursor-pointer border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
              tab === key ? "border-brand text-brand" : "border-transparent text-body hover:text-ink"
            }`}
          >
            {key === "staff" ? t("tabStaff") : t("tabRoles")}
          </button>
        ))}
      </div>

      {tab === "staff" ? (
        <AdminStaffTable
          onSelectStaff={(member) => setSelectedStaff(member)}
          onOpenAssign={(member) => setAssignState({ open: true, member: member ?? null })}
        />
      ) : (
        <AdminRolesTable
          roles={roles}
          isLoading={rolesQuery.isLoading}
          isError={rolesQuery.isError}
          onRetry={() => void rolesQuery.refetch()}
          onCreateRole={() => setRoleFormState({ open: true, role: null })}
          onEditRole={(role) => setRoleFormState({ open: true, role })}
          onEditPermissions={(role) => setPermRole(role)}
        />
      )}

      <AdminStaffDetailModal
        member={selectedStaff}
        onClose={() => setSelectedStaff(null)}
        onAssignMore={(member) => {
          setSelectedStaff(null);
          setAssignState({ open: true, member });
        }}
      />

      <AdminAssignRoleModal
        open={assignState.open}
        preselectedMember={assignState.member}
        roles={roles}
        onClose={() => setAssignState({ open: false, member: null })}
      />

      <AdminRoleFormModal
        open={roleFormState.open}
        editingRole={roleFormState.role}
        onClose={() => setRoleFormState({ open: false, role: null })}
      />

      <AdminRolePermissionsModal
        key={permRole ? `${permRole.id}:${permRole.permissions.join(",")}` : "none"}
        role={permRole}
        groups={groups}
        onClose={() => setPermRole(null)}
      />
    </AdminShellSection>
  );
}
