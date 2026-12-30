"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { useLiveAdminPaymentsQuery } from "@/hooks/query/admin-platform.hooks";
import type { ApiAdminPaymentRow } from "@/lib/api/admin-platform.api";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminEntityTable, type AdminTableColumn } from "../shared/AdminEntityTable";
import { AdminFilterBar } from "../shared/AdminFilterBar";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminShellSection } from "../shared/AdminShellSection";
import { AdminStatGrid } from "../shared/AdminStatGrid";

const PAGE_SIZE = 15;

export function AdminPaymentsView() {
  const t = useTranslations("admin.payments");
  const tL = useTranslations("admin.live");
  const locale = useLocale() as AppLocale;
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const query = useLiveAdminPaymentsQuery({ page, limit: PAGE_SIZE, search: searchQuery.trim() || undefined, status: statusFilter || undefined });
  const reset = () => { setPage(1); setSearchQuery(""); setStatusFilter(""); };

  const byStatus = query.data?.summary.byStatus ?? [];
  const totalFor = (st: string) => byStatus.find((s) => s.status === st)?.amountTotal ?? 0;

  const columns: AdminTableColumn<ApiAdminPaymentRow>[] = [
    { key: "id", header: "Payment", render: (p) => <Link href={`/admin/payments/${encodeURIComponent(p.id)}`} className="font-semibold tabular-nums text-brand-blue hover:underline">{p.transactionId ?? p.id.slice(0, 10)}</Link> },
    { key: "renter", header: "Renter", render: (p) => p.renter.name },
    { key: "property", header: "Property", render: (p) => p.lease.property.title },
    { key: "amount", header: "Amount", render: (p) => <span className="font-semibold tabular-nums text-ink">{formatRwfLocalized(p.amount, locale)}</span> },
    { key: "allocated", header: "Allocated", render: (p) => <span className="tabular-nums text-body">{formatRwfLocalized(p.allocatedTotal, locale)}</span> },
    { key: "status", header: "Status", render: (p) => <StatusBadge label={p.status} tone={getAdminStatusTone(p.status)} /> },
  ];

  const items = query.data?.items ?? [];
  const pagination = query.data?.pagination;

  return (
    <AdminShellSection title={t("title")} description={tL("paymentsReadOnlyDesc")}>
      <AdminStatGrid
        items={[
          { label: tL("confirmed"), value: formatRwfLocalized(totalFor("PAID") + totalFor("CONFIRMED"), locale), helper: tL("settledLedger") },
          { label: tL("pending"), value: formatRwfLocalized(totalFor("PENDING"), locale), helper: tL("awaitingConfirm") },
          { label: tL("failed"), value: formatRwfLocalized(totalFor("FAILED"), locale), helper: tL("uncollectedAttempts") },
          { label: tL("allocatedTotal"), value: formatRwfLocalized(query.data?.summary.allocatedTotal ?? 0, locale), helper: tL("appliedObligations") },
        ]}
      />
      <AdminFilterBar
        searchQuery={searchQuery}
        onSearchChange={(val) => { setSearchQuery(val); setPage(1); }}
        searchPlaceholder={t("searchPlaceholder")}
        searchLabel={t("searchPlaceholder")}
        filters={[{ key: "status", label: t("allStatuses"), options: ["PENDING", "PAID", "FAILED", "CANCELLED"].map((v) => ({ value: v, label: v })) }]}
        selectedFilters={{ status: statusFilter }}
        onFilterChange={(_, val) => { setPage(1); setStatusFilter(val); }}
        onReset={reset}
      />
      {query.isLoading || query.isError ? (
        <AdminQueryState isLoading={query.isLoading} isError={query.isError} onRetry={() => void query.refetch()} />
      ) : (
        <div className="space-y-4">
          <AdminEntityTable items={items} columns={columns} getRowKey={(p) => p.id} itemLabel={t("itemLabel")} onResetEmpty={reset} disableClientPagination />
          {pagination && pagination.total > 0 ? (
            <Pagination currentPage={pagination.page} totalPages={Math.max(1, pagination.totalPages)} onPageChange={setPage} totalItems={pagination.total} itemsPerPage={pagination.limit} itemLabel={t("itemLabel")} />
          ) : null}
        </div>
      )}
    </AdminShellSection>
  );
}
