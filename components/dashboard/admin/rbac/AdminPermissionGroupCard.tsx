"use client";

import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { PlatformPermissionGroupDto } from "@/lib/api/admin-rbac.api";

export function AdminPermissionGroupCard({
  group,
  selectedSet,
  onToggle,
}: {
  group: PlatformPermissionGroupDto;
  selectedSet: ReadonlySet<string>;
  onToggle: (id: string) => void;
}) {
  const t = useTranslations("admin.rbac");
  const count = group.permissions.filter((p) => selectedSet.has(p.id)).length;

  return (
    <div className="border border-line bg-white p-3.5">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-ink">{t(`modules.${group.module}`)}</h4>
        <span className="text-xs text-faint">
          {count === 0
            ? t("noAccessForPage")
            : t("selectedOfTotal", { selected: count, total: group.permissions.length })}
        </span>
      </div>
      <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {group.permissions.map((perm) => {
          const checked = selectedSet.has(perm.id);
          return (
            <label
              key={perm.id}
              className={`flex cursor-pointer items-center justify-between border px-3 py-2 text-xs ${
                checked ? "border-brand bg-brand/5 text-ink" : "border-line bg-surface/30 text-body"
              }`}
            >
              <span className="flex items-center gap-2">
                <input type="checkbox" checked={checked} onChange={() => onToggle(perm.id)} className="size-3.5 accent-brand" />
                <span className="font-medium text-ink">{t(`actions.${perm.action}`)}</span>
              </span>
              <StatusBadge label={perm.kind === "view" ? t("kindView") : t("kindAction")} tone={perm.kind === "view" ? "info" : "warning"} />
            </label>
          );
        })}
      </div>
    </div>
  );
}
