"use client";

import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { useSetPlatformRoleStatusMutation } from "@/hooks/query/admin-rbac.hooks";
import type { PlatformRoleDto } from "@/lib/api/admin-rbac.api";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminRoleRowActions } from "./AdminRoleRowActions";

export function AdminRolesTable({
  roles,
  isLoading,
  isError,
  onRetry,
  onCreateRole,
  onEditRole,
  onEditPermissions,
}: {
  roles: PlatformRoleDto[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onCreateRole: () => void;
  onEditRole: (role: PlatformRoleDto) => void;
  onEditPermissions: (role: PlatformRoleDto) => void;
}) {
  const t = useTranslations("admin.rbac");
  const toggleStatus = useSetPlatformRoleStatusMutation();

  const handleToggle = async (role: PlatformRoleDto) => {
    try {
      const res = await toggleStatus.mutateAsync({ roleId: role.id, isActive: !role.isActive });
      toast.success(
        res.isActive ? t("roleActivatedToast") : t("roleDeactivatedToast", { count: res.affectedUsers }),
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("actionFailed"));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-body">{t("rolesSubtitle")}</p>
        <Button type="button" variant="outline" onClick={onCreateRole} className="h-9 rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface focus-visible:border-ink/40 focus-visible:ring-ink/15">
          <Plus aria-hidden="true" className="mr-1.5 size-4" />
          {t("createRole")}
        </Button>
      </div>

      <AdminQueryState isLoading={isLoading} isError={isError} onRetry={onRetry} />

      {!isLoading && !isError ? (
        <div className="overflow-x-auto border border-line bg-white">
          <table className="w-full min-w-[740px] text-left">
            <thead className="border-b border-line bg-surface/70 text-xs font-semibold uppercase tracking-wider text-faint">
              <tr>
                <th className="px-4 py-3">{t("colRoleName")}</th>
                <th className="px-4 py-3">{t("colType")}</th>
                <th className="px-4 py-3">{t("colStatus")}</th>
                <th className="px-4 py-3">{t("colPermissions")}</th>
                <th className="px-4 py-3">{t("colAssigned")}</th>
                <th className="px-4 py-3 text-right">{t("colActions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {roles.map((role) => (
                <tr key={role.id} className="hover:bg-surface/40">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-ink">{role.name}</div>
                    <div className="text-xs text-body">{role.key}{role.description ? ` — ${role.description}` : ""}</div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge label={role.isProtected ? t("protectedSystemType") : t("customRoleType")} tone={role.isSuperAdmin ? "info" : role.isProtected ? "neutral" : "success"} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge label={role.isActive ? t("statusActive") : t("statusInactive")} tone={role.isActive ? "success" : "warning"} />
                  </td>
                  <td className="px-4 py-3 text-xs text-body">
                    {role.isSuperAdmin ? t("unrestrictedAccess") : role.key === "DEVELOPER" ? t("developerLockedZero") : t("permissionCount", { count: role.permissions.length })}
                  </td>
                  <td className="px-4 py-3 text-xs text-ink">{role.assignedCount}</td>
                  <td className="px-4 py-3 text-right">
                    <AdminRoleRowActions role={role} isPending={toggleStatus.isPending} onEdit={onEditRole} onEditPermissions={onEditPermissions} onToggleStatus={(r) => void handleToggle(r)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
