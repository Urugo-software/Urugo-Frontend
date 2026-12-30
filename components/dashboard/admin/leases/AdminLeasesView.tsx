"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { useLiveAdminLeasesQuery } from "@/hooks/query/admin-platform.hooks";
import type { ApiAdminLeaseRow } from "@/lib/api/admin-platform.api";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminEntityTable, type AdminTableColumn } from "../shared/AdminEntityTable";
import { AdminFilterBar } from "../shared/AdminFilterBar";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminShellSection } from "../shared/AdminShellSection";

const PAGE_SIZE = 15;

export function AdminLeasesView() {
  const t = useTranslations("admin.leases");
  const tL = useTranslations("admin.live");
  const locale = useLocale() as AppLocale;
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const query = useLiveAdminLeasesQuery({
    page,
    limit: PAGE_SIZE,
    search: searchQuery.trim() || undefined,
    status: statusFilter || undefined,
  });

  const reset = () => { setPage(1); setSearchQuery(""); setStatusFilter(""); };
  const columns: AdminTableColumn<ApiAdminLeaseRow>[] = [
    { key: "id", header: tL("leaseId"), render: (l) => <Link href={`/admin/leases/${encodeURIComponent(l.id)}`} className="font-semibold tabular-nums text-brand-blue hover:underline">{l.id.slice(0, 10)}</Link> },
    { key: "property", header: tL("property"), render: (l) => <div><p className="font-semibold text-ink">{l.property.title}</p><p className="text-xs text-body">{l.property.landlord.name}</p></div> },
    { key: "renter", header: tL("renter"), render: (l) => l.renter.name },
    { key: "rent", header: tL("monthlyRent"), render: (l) => <span className="font-semibold tabular-nums text-ink">{formatRwfLocalized(l.monthlyRent, locale)}</span> },
    { key: "status", header: tL("status"), render: (l) => <StatusBadge label={l.status} tone={getAdminStatusTone(l.status)} /> },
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
          { key: "status", label: t("allStatuses"), options: ["PENDING", "ACTIVE", "GRACE_PERIOD", "TERMINATED", "EXPIRED"].map((v) => ({ value: v, label: v })) },
        ]}
        selectedFilters={{ status: statusFilter }}
        onFilterChange={(_, val) => { setPage(1); setStatusFilter(val); }}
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
