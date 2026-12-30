"use client";

import { KeyRound, Pencil, Power } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PlatformRoleDto } from "@/lib/api/admin-rbac.api";

export function AdminRoleRowActions({
  role,
  isPending,
  onEdit,
  onEditPermissions,
  onToggleStatus,
}: {
  role: PlatformRoleDto;
  isPending: boolean;
  onEdit: (role: PlatformRoleDto) => void;
  onEditPermissions: (role: PlatformRoleDto) => void;
  onToggleStatus: (role: PlatformRoleDto) => void;
}) {
  const t = useTranslations("admin.rbac");
  if (role.isProtected) {
    return <span className="text-xs font-medium text-faint">{t("protectedRoleBadge")}</span>;
  }
  return (
    <div className="inline-flex flex-wrap justify-end gap-1.5">
      <button type="button" onClick={() => onEdit(role)} className="inline-flex cursor-pointer items-center gap-1 border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink hover:bg-surface">
        <Pencil aria-hidden="true" className="size-3.5" />
        {t("edit")}
      </button>
      <button type="button" onClick={() => onEditPermissions(role)} className="inline-flex cursor-pointer items-center gap-1 border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink hover:bg-surface">
        <KeyRound aria-hidden="true" className="size-3.5" />
        {t("permissions")}
      </button>
      <button type="button" disabled={isPending} onClick={() => onToggleStatus(role)} className="inline-flex cursor-pointer items-center gap-1 border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink hover:bg-surface disabled:opacity-50">
        <Power aria-hidden="true" className="size-3.5" />
        {role.isActive ? t("deactivate") : t("activate")}
      </button>
    </div>
  );
}
