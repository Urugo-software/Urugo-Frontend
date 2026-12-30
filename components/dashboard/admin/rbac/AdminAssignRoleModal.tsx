"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAssignPlatformStaffRoleMutation } from "@/hooks/query/admin-rbac.hooks";
import { useLiveAdminUsersQuery } from "@/hooks/query/admin-platform.hooks";
import type { PlatformRoleDto, PlatformStaffMemberDto } from "@/lib/api/admin-rbac.api";

export function AdminAssignRoleModal({
  open,
  preselectedMember,
  roles,
  onClose,
}: {
  open: boolean;
  preselectedMember: PlatformStaffMemberDto | null;
  roles: PlatformRoleDto[];
  onClose: () => void;
}) {
  const t = useTranslations("admin.rbac");
  const [search, setSearch] = useState("");
  const [userId, setUserId] = useState("");
  const [roleKey, setRoleKey] = useState("");
  const assign = useAssignPlatformStaffRoleMutation();
  const usersQuery = useLiveAdminUsersQuery({ page: 1, limit: 10, search: search.trim() || undefined });
  const assignableRoles = roles.filter((r) => !r.isProtected && r.isActive);
  const selectedUserId = preselectedMember?.id ?? userId;

  const handleSubmit = async () => {
    if (!selectedUserId || !roleKey) {
      toast.error(t("selectUserAndRole"));
      return;
    }
    try {
      await assign.mutateAsync({ userId: selectedUserId, roleKey });
      toast.success(t("roleAssignedToast"));
      setUserId("");
      setRoleKey("");
      setSearch("");
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("actionFailed"));
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={t("assignRoleTitle")}
      description={t("assignRoleDesc")}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} className="h-9 rounded-none border-line text-xs font-semibold">
            {t("cancel")}
          </Button>
          <Button type="button" variant="outline" disabled={assign.isPending || !selectedUserId || !roleKey} onClick={() => void handleSubmit()} className="h-9 rounded-none border-line bg-surface px-4 text-xs font-semibold text-ink hover:bg-surface/80 focus-visible:border-ink/40 focus-visible:ring-ink/15">
            {t("assignRole")}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {preselectedMember ? (
          <div className="border border-line bg-surface/40 p-3 text-sm">
            <div className="font-semibold text-ink">{preselectedMember.name}</div>
            <div className="text-xs text-body">{preselectedMember.email}</div>
          </div>
        ) : (
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-ink">{t("selectStaffUser")}</label>
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t("searchUsersPlaceholder")} className="h-9 rounded-none border-line bg-white text-sm" />
            <select
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              className="h-10 w-full border border-line bg-white px-3 text-sm text-ink"
            >
              <option value="">{t("chooseUserOption")}</option>
              {(usersQuery.data?.users ?? []).map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-ink">{t("selectCustomRole")}</label>
          {assignableRoles.length === 0 ? (
            <p className="text-xs text-body">{t("noAssignableRoles")}</p>
          ) : (
            <select
              value={roleKey}
              onChange={(e) => setRoleKey(e.target.value)}
              className="h-10 w-full border border-line bg-white px-3 text-sm text-ink"
            >
              <option value="">{t("chooseRoleOption")}</option>
              {assignableRoles.map((r) => (
                <option key={r.id} value={r.key}>
                  {r.name} ({r.key})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    </ModalDialog>
  );
}
