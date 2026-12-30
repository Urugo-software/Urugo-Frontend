"use client";

import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { useRevokePlatformStaffRoleMutation } from "@/hooks/query/admin-rbac.hooks";
import type { PlatformStaffMemberDto } from "@/lib/api/admin-rbac.api";

export function AdminStaffDetailModal({
  member,
  onClose,
  onAssignMore,
}: {
  member: PlatformStaffMemberDto | null;
  onClose: () => void;
  onAssignMore: (member: PlatformStaffMemberDto) => void;
}) {
  const t = useTranslations("admin.rbac");
  const revoke = useRevokePlatformStaffRoleMutation();

  const handleRevoke = async (roleKey: string) => {
    if (!member) return;
    try {
      await revoke.mutateAsync({ userId: member.id, roleKey });
      toast.success(t("roleRevokedToast"));
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("actionFailed"));
    }
  };

  return (
    <ModalDialog
      open={Boolean(member)}
      onClose={onClose}
      title={member?.name ?? t("staffDetails")}
      description={member?.email}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} className="h-9 rounded-none border-line text-xs font-semibold">
            {t("close")}
          </Button>
          {member ? (
            <Button type="button" variant="outline" onClick={() => onAssignMore(member)} className="h-9 rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface focus-visible:border-ink/40 focus-visible:ring-ink/15">
              {t("assignRole")}
            </Button>
          ) : null}
        </>
      }
    >
      {member ? (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-faint">{t("assignedRoles")}</p>
            <div className="mt-2 space-y-2">
              {member.assignedRoles.length === 0 ? (
                <p className="text-xs text-body">{t("noRolesAssigned")}</p>
              ) : (
                member.assignedRoles.map((role) => (
                  <div key={role.id} className="flex items-center justify-between border border-line bg-surface/40 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-ink">{role.name}</span>
                      <StatusBadge label={role.key} tone={role.isSuperAdmin ? "info" : role.isActive ? "neutral" : "warning"} />
                    </div>
                    {!role.isSuperAdmin ? (
                      <button
                        type="button"
                        disabled={revoke.isPending}
                        onClick={() => void handleRevoke(role.key)}
                        className="cursor-pointer border border-rose-200 bg-white px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                      >
                        {t("revoke")}
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-faint">{t("protectedRoleBadge")}</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-faint">{t("effectivePermissions")}</p>
            {member.isSuperAdmin ? (
              <p className="mt-1 text-xs text-body">{t("superAdminAllAccess")}</p>
            ) : member.effectivePermissions.length === 0 ? (
              <p className="mt-1 text-xs text-body">{t("noPermissionsAssigned")}</p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {member.effectivePermissions.map((perm) => (
                  <span key={perm} className="border border-line bg-white px-2 py-0.5 text-[11px] font-medium text-ink">
                    {perm}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </ModalDialog>
  );
}
