"use client";

import { useState } from "react";
import { UserPlus, Search, Shield } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Pagination } from "@/components/shared/Pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePlatformStaffQuery } from "@/hooks/query/admin-rbac.hooks";
import type { PlatformStaffMemberDto } from "@/lib/api/admin-rbac.api";
import { AdminQueryState } from "../shared/AdminQueryState";

export function AdminStaffTable({
  onSelectStaff,
  onOpenAssign,
}: {
  onSelectStaff: (member: PlatformStaffMemberDto) => void;
  onOpenAssign: (member?: PlatformStaffMemberDto) => void;
}) {
  const t = useTranslations("admin.rbac");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const query = usePlatformStaffQuery({ page, limit: 12, search: search.trim() || undefined });
  const items = query.data?.items ?? [];
  const pagination = query.data?.pagination;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t("searchStaffPlaceholder")}
            aria-label={t("searchStaffPlaceholder")}
            className="h-9 rounded-none border-line bg-white pl-9 text-sm"
          />
        </div>
        <Button type="button" variant="outline" onClick={() => onOpenAssign()} className="h-9 rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface focus-visible:border-ink/40 focus-visible:ring-ink/15">
          <UserPlus aria-hidden="true" className="mr-1.5 size-4" />
          {t("assignRole")}
        </Button>
      </div>

      <AdminQueryState isLoading={query.isLoading} isError={query.isError} onRetry={() => void query.refetch()} />

      {!query.isLoading && !query.isError ? (
        items.length === 0 ? (
          <div className="border border-line bg-white p-8 text-center text-sm text-body">{t("emptyStaff")}</div>
        ) : (
          <div className="overflow-x-auto border border-line bg-white">
            <table className="w-full min-w-[720px] text-left">
              <thead className="border-b border-line bg-surface/70 text-xs font-semibold uppercase tracking-wider text-faint">
                <tr>
                  <th className="px-4 py-3">{t("colStaff")}</th>
                  <th className="px-4 py-3">{t("colRoles")}</th>
                  <th className="px-4 py-3">{t("colStatus")}</th>
                  <th className="px-4 py-3">{t("colPermissions")}</th>
                  <th className="px-4 py-3 text-right">{t("colActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-sm">
                {items.map((member) => (
                  <tr key={member.id} className="hover:bg-surface/40">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-ink">{member.name}</div>
                      <div className="text-xs text-body">{member.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {member.isSuperAdmin ? <StatusBadge label="SUPER_ADMIN" tone="info" /> : null}
                        {member.assignedRoles.filter((r) => !r.isSuperAdmin).map((r) => (
                          <StatusBadge key={r.id} label={r.name} tone={r.isActive ? "neutral" : "warning"} />
                        ))}
                        {!member.isSuperAdmin && member.assignedRoles.length === 0 ? (
                          <span className="text-xs text-body">{t("noRolesAssigned")}</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={member.banned ? t("statusBanned") : member.isActive ? t("statusActive") : t("statusInactive")}
                        tone={member.banned ? "danger" : member.isActive ? "success" : "warning"}
                      />
                    </td>
                    <td className="px-4 py-3 text-xs text-body">
                      {member.isSuperAdmin ? t("unrestrictedAccess") : t("permissionCount", { count: member.effectivePermissions.length })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectStaff(member)}
                        className="inline-flex cursor-pointer items-center gap-1 border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink hover:bg-surface"
                      >
                        <Shield aria-hidden="true" className="size-3.5" />
                        {t("manage")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : null}

      {pagination && pagination.totalPages > 1 ? (
        <Pagination currentPage={pagination.page} totalPages={pagination.totalPages} onPageChange={setPage} totalItems={pagination.total} itemsPerPage={pagination.limit} itemLabel={t("staffItemLabel")} />
      ) : null}
    </div>
  );
}
