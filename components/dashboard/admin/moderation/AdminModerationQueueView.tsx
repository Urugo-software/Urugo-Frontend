"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertCircle, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { useModerationReportsQuery } from "@/hooks/query/admin-moderation.hooks";
import type { ApiPropertyReportCategory, ApiPropertyReportStatus } from "@/lib/api/admin-moderation.api";
import {
  REPORT_CATEGORY_LABELS,
  REPORT_CATEGORY_OPTIONS,
  REPORT_STATUS_LABELS,
  REPORT_STATUS_OPTIONS,
  formatModerationDate,
} from "@/utils/admin-moderation";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminFilterBar } from "../shared/AdminFilterBar";
import { AdminShellSection } from "../shared/AdminShellSection";
import { AdminModerationStats } from "./AdminModerationStats";

const PAGE_SIZE = 20;
const EMPTY_SUMMARY = { openCount: 0, underReviewCount: 0, escalatedCount: 0, resolvedCount: 0 };

export function AdminModerationQueueView() {
  const t = useTranslations("admin.moderation");
  const tP = useTranslations("admin.moderation.phase1");
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ApiPropertyReportStatus | "">("");
  const [categoryFilter, setCategoryFilter] = useState<ApiPropertyReportCategory | "">("");

  const { data, isLoading, isError, refetch } = useModerationReportsQuery({
    page,
    limit: PAGE_SIZE,
    status: statusFilter,
    category: categoryFilter,
    search: searchQuery,
  });

  const resetFilters = () => {
    setPage(1);
    setSearchQuery("");
    setStatusFilter("");
    setCategoryFilter("");
  };

  const rows = data?.items ?? [];
  const headers = [t("colId"), tP("colProperty"), tP("colCategory"), tP("colReportsCount"), t("colReporter"), t("colStatus"), tP("colDate"), tP("colAction")];

  return (
    <AdminShellSection title={t("title")} description={t("description")}>
      <AdminModerationStats summary={data?.summary ?? EMPTY_SUMMARY} />
      <AdminFilterBar
        searchQuery={searchQuery}
        onSearchChange={(val) => { setSearchQuery(val); setPage(1); }}
        searchPlaceholder={t("searchPlaceholder")}
        searchLabel={t("searchPlaceholder")}
        filters={[
          { key: "status", label: t("allStatuses"), options: REPORT_STATUS_OPTIONS },
          { key: "category", label: tP("allCategories"), options: REPORT_CATEGORY_OPTIONS },
        ]}
        selectedFilters={{ status: statusFilter, category: categoryFilter }}
        onFilterChange={(key, val) => {
          setPage(1);
          if (key === "status") setStatusFilter(val as ApiPropertyReportStatus | "");
          else setCategoryFilter(val as ApiPropertyReportCategory | "");
        }}
        onReset={resetFilters}
      />
      {isLoading ? (
        <div className="border border-line bg-white p-10 text-center text-sm text-body">{tP("loadingLabel")}</div>
      ) : isError ? (
        <EmptyStateBox
          icon={AlertCircle}
          title={tP("errorTitle")}
          description={tP("errorDesc")}
          action={<Button type="button" onClick={() => void refetch()} className="rounded-none bg-brand text-xs text-white">{tP("retryAction")}</Button>}
        />
      ) : rows.length === 0 ? (
        <EmptyStateBox icon={ShieldAlert} title={t("notFoundTitle")} description={t("notFoundDesc")} />
      ) : (
        <div>
          <div className="overflow-x-auto border border-line bg-white shadow-2xs">
            <table className="w-full min-w-[760px] text-left">
              <thead className="border-b border-line bg-surface/70 text-xs font-semibold uppercase tracking-wider text-faint">
                <tr>{headers.map((h) => <th key={h} className="px-4 py-3.5">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.id} className="text-sm hover:bg-surface/40">
                    <td className="px-4 py-3.5"><Link href={`/admin/moderation/${encodeURIComponent(r.id)}`} className="font-semibold tabular-nums text-brand-blue hover:underline">{r.reportCode}</Link></td>
                    <td className="px-4 py-3.5"><p className="font-semibold text-ink">{r.propertyTitle}</p><p className="text-xs text-body">{r.propertyNumber}{r.isPossibleDuplicate ? ` · ${tP("duplicateBadge")}` : ""}</p></td>
                    <td className="px-4 py-3.5 text-body">{REPORT_CATEGORY_LABELS[r.category]}</td>
                    <td className="px-4 py-3.5 font-semibold tabular-nums text-ink">{r.propertyReportsCount}</td>
                    <td className="px-4 py-3.5 text-body">{r.reporterLabel}</td>
                    <td className="px-4 py-3.5"><StatusBadge label={REPORT_STATUS_LABELS[r.status]} tone={getAdminStatusTone(REPORT_STATUS_LABELS[r.status])} /></td>
                    <td className="px-4 py-3.5 tabular-nums text-body">{formatModerationDate(r.createdAt)}</td>
                    <td className="px-4 py-3.5"><Link href={`/admin/moderation/${encodeURIComponent(r.id)}`} className="text-xs font-semibold text-brand-blue hover:underline">{tP("viewAction")}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data?.pagination ? (
            <Pagination currentPage={data.pagination.page} totalPages={Math.max(1, data.pagination.totalPages)} onPageChange={setPage} totalItems={data.pagination.total} itemsPerPage={data.pagination.limit} itemLabel={t("itemLabel")} />
          ) : null}
        </div>
      )}
    </AdminShellSection>
  );
}
