"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { useLiveAdminRenterHistoryQuery } from "@/hooks/query/admin-platform.hooks";
import type { ApiAdminRenterHistoryRow } from "@/lib/api/admin-platform.api";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminEntityTable, type AdminTableColumn } from "../shared/AdminEntityTable";
import { AdminFilterBar } from "../shared/AdminFilterBar";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminShellSection } from "../shared/AdminShellSection";

const PAGE_SIZE = 15;

export function AdminRenterHistoryView() {
  const t = useTranslations("admin.renterHistory");
  const tL = useTranslations("admin.live");
  const locale = useLocale() as AppLocale;
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const query = useLiveAdminRenterHistoryQuery({ page, limit: PAGE_SIZE, search: searchQuery.trim() || undefined, status: statusFilter || undefined });
  const reset = () => { setPage(1); setSearchQuery(""); setStatusFilter(""); };

  const columns: AdminTableColumn<ApiAdminRenterHistoryRow>[] = [
    { key: "id", header: "Record", render: (r) => <Link href={`/admin/renter-history/${encodeURIComponent(r.id)}`} className="font-semibold tabular-nums text-brand-blue hover:underline">{r.id.slice(0, 10)}</Link> },
    { key: "renter", header: "Renter", render: (r) => r.renter.name },
    { key: "landlord", header: "Landlord", render: (r) => r.landlord.name },
    { key: "property", header: "Property", render: (r) => r.lease.property.title },
    { key: "amount", header: "Claimed", render: (r) => <span className="font-semibold tabular-nums text-ink">{formatRwfLocalized(r.claimedAmount, locale)}</span> },
    { key: "status", header: "Status", render: (r) => <StatusBadge label={r.status} tone={getAdminStatusTone(r.status)} /> },
  ];

  const items = query.data?.items ?? [];
  const pagination = query.data?.pagination;

  return (
    <AdminShellSection title={t("title")} description={tL("renterHistoryReadOnlyDesc")}>
      <AdminFilterBar
        searchQuery={searchQuery}
        onSearchChange={(val) => { setSearchQuery(val); setPage(1); }}
        searchPlaceholder={t("searchPlaceholder")}
        searchLabel={t("searchPlaceholder")}
        filters={[{ key: "status", label: t("allStatuses"), options: ["ACTIVE", "DISPUTED", "SETTLED", "WITHDRAWN"].map((v) => ({ value: v, label: v })) }]}
        selectedFilters={{ status: statusFilter }}
        onFilterChange={(_, val) => { setPage(1); setStatusFilter(val); }}
        onReset={reset}
      />
      {query.isLoading || query.isError ? (
        <AdminQueryState isLoading={query.isLoading} isError={query.isError} onRetry={() => void query.refetch()} />
      ) : (
        <div className="space-y-4">
          <AdminEntityTable items={items} columns={columns} getRowKey={(r) => r.id} itemLabel={t("itemLabel")} onResetEmpty={reset} disableClientPagination />
          {pagination && pagination.total > 0 ? (
            <Pagination currentPage={pagination.page} totalPages={Math.max(1, pagination.totalPages)} onPageChange={setPage} totalItems={pagination.total} itemsPerPage={pagination.limit} itemLabel={t("itemLabel")} />
          ) : null}
        </div>
      )}
    </AdminShellSection>
  );
}
