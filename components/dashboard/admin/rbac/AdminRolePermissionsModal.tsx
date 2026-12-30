"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { useReplacePlatformRolePermissionsMutation } from "@/hooks/query/admin-rbac.hooks";
import type { PlatformPermissionGroupDto, PlatformRoleDto } from "@/lib/api/admin-rbac.api";
import { AdminPermissionGroupCard } from "./AdminPermissionGroupCard";

export function AdminRolePermissionsModal({
  role,
  groups,
  onClose,
}: {
  role: PlatformRoleDto | null;
  groups: PlatformPermissionGroupDto[];
  onClose: () => void;
}) {
  const t = useTranslations("admin.rbac");
  const save = useReplacePlatformRolePermissionsMutation();
  const [selected, setSelected] = useState<string[]>(() => (role ? [...role.permissions] : []));

  const initialSet = new Set(role?.permissions ?? []);
  const selectedSet = new Set(selected);
  const removedCount = [...initialSet].filter((p) => !selectedSet.has(p)).length;
  const addedCount = selected.filter((p) => !initialSet.has(p)).length;

  const togglePermission = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
  };

  const handleSave = async () => {
    if (!role) return;
    try {
      const res = await save.mutateAsync({ roleId: role.id, permissions: selected });
      toast.success(
        res.sessionsInvalidated
          ? t("permissionsUpdatedRevokedToast", { count: res.affectedUsers })
          : t("permissionsUpdatedLiveToast"),
      );
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("actionFailed"));
    }
  };

  return (
    <ModalDialog
      open={Boolean(role)}
      onClose={onClose}
      title={t("configurePermissionsTitle", { name: role?.name ?? "" })}
      description={t("configurePermissionsDesc")}
      maxWidthClassName="max-w-3xl"
      footer={
        <>
          <div className="mr-auto text-xs text-body">
            {t("permissionReviewSummary", { total: selected.length, added: addedCount, removed: removedCount })}
          </div>
          <Button type="button" variant="outline" onClick={onClose} className="h-9 rounded-none border-line text-xs font-semibold">
            {t("cancel")}
          </Button>
          <Button type="button" variant="outline" disabled={save.isPending} onClick={() => void handleSave()} className="h-9 rounded-none border-line bg-surface px-4 text-xs font-semibold text-ink hover:bg-surface/80 focus-visible:border-ink/40 focus-visible:ring-ink/15">
            {t("savePermissions")}
          </Button>
        </>
      }
    >
      <div className="max-h-[58vh] space-y-3 overflow-y-auto pr-1">
        {removedCount > 0 ? (
          <div className="border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            {t("removalInvalidationNotice", { count: removedCount })}
          </div>
        ) : null}
        {groups.map((group) => (
          <AdminPermissionGroupCard key={group.module} group={group} selectedSet={selectedSet} onToggle={togglePermission} />
        ))}
      </div>
    </ModalDialog>
  );
}
