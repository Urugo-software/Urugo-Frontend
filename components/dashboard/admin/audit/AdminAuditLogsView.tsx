"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Pagination } from "@/components/shared/Pagination";
import { useLiveAdminAuditLogsQuery } from "@/hooks/query/admin-platform.hooks";
import type { ApiAdminAuditLogRow } from "@/lib/api/admin-platform.api";
import { AdminEntityTable, type AdminTableColumn } from "../shared/AdminEntityTable";
import { AdminFilterBar } from "../shared/AdminFilterBar";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminShellSection } from "../shared/AdminShellSection";

const PAGE_SIZE = 20;

export function AdminAuditLogsView() {
  const t = useTranslations("admin.auditLogs");
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [targetType, setTargetType] = useState("");

  const query = useLiveAdminAuditLogsQuery({
    page,
    limit: PAGE_SIZE,
    search: searchQuery.trim() || undefined,
    targetType: targetType || undefined,
  });

  const reset = () => { setPage(1); setSearchQuery(""); setTargetType(""); };

  const columns: AdminTableColumn<ApiAdminAuditLogRow>[] = [
    { key: "time", header: t("colTime"), render: (l) => <span className="tabular-nums text-xs text-body">{new Date(l.createdAt).toLocaleString()}</span> },
    { key: "actor", header: t("colActor"), render: (l) => <div><p className="font-semibold text-ink">{l.adminName ?? "System"}</p><p className="text-xs text-body">{l.adminEmail ?? ""}</p></div> },
    { key: "action", header: t("colAction"), render: (l) => <span className="font-semibold text-ink">{l.action}</span> },
    { key: "target", header: t("colTarget"), render: (l) => <span className="text-xs text-body">{l.targetType} · {l.targetId}</span> },
    { key: "details", header: t("colReason"), render: (l) => <span className="text-xs text-body">{l.details ?? l.affectedData ?? "—"}</span> },
  ];

  const items = query.data?.items ?? [];
  const pagination = query.data?.pagination;

  return (
    <AdminShellSection title={t("title")} description={t("description")}>
      <AdminFilterBar
        searchQuery={searchQuery}
        onSearchChange={(val) => { setSearchQuery(val); setPage(1); }}
        searchPlaceholder={t("searchPlaceholder")}
        searchLabel={t("searchPlaceholder")}
        filters={[
          {
            key: "targetType",
            label: t("allCategories"),
            options: ["USER", "PROPERTY", "STAFF_ROLE", "SYSTEM_SETTINGS", "LANDLORD", "RENTER"].map((v) => ({ value: v, label: v })),
          },
        ]}
        selectedFilters={{ targetType }}
        onFilterChange={(_, val) => { setPage(1); setTargetType(val); }}
        onReset={reset}
      />
      {query.isLoading || query.isError ? (
        <AdminQueryState isLoading={query.isLoading} isError={query.isError} onRetry={() => void query.refetch()} />
      ) : (
        <div className="space-y-4">
          <AdminEntityTable items={items} columns={columns} getRowKey={(l) => l.id} itemLabel={t("itemLabel")} onResetEmpty={reset} disableClientPagination />
          {pagination && pagination.total > 0 ? (
            <Pagination currentPage={pagination.page} totalPages={Math.max(1, pagination.totalPages)} onPageChange={setPage} totalItems={pagination.total} itemsPerPage={pagination.limit} itemLabel={t("itemLabel")} />
          ) : null}
        </div>
      )}
    </AdminShellSection>
  );
}
