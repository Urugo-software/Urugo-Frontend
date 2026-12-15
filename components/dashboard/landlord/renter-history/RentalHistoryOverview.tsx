"use client";

import { useEffect, useState } from "react";
import { FileCheck, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { DebtReportStatus } from "@/api/renter-history.api";
import { DashboardSearchInput } from "@/components/shared/DashboardSearchInput";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { Pagination } from "@/components/shared/Pagination";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import { useLandlordDebtReports } from "@/hooks/query/renter-history.hooks";
import { CreateDebtReportModal } from "./CreateDebtReportModal";
import { DebtReportCard } from "./DebtReportCard";

type StatusTab = "ALL" | "ACTIVE" | "DISPUTED" | "SETTLED" | "WITHDRAWN";

const TABS: StatusTab[] = ["ALL", "ACTIVE", "DISPUTED", "SETTLED", "WITHDRAWN"];
const PAGE_SIZE = 10;

interface RentalHistoryOverviewProps {
  initialLeaseId?: string;
  initialOpenCreate?: boolean;
}

export function RentalHistoryOverview({
  initialLeaseId,
  initialOpenCreate = false,
}: RentalHistoryOverviewProps) {
  const t = useTranslations("landlord.renterHistory.live");
  const [statusTab, setStatusTab] = useState<StatusTab>("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(initialOpenCreate);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const query = useLandlordDebtReports({
    page,
    pageSize: PAGE_SIZE,
    status: statusTab === "ALL" ? undefined : (statusTab as DebtReportStatus),
    search: debouncedSearch || undefined,
  });

  const items = query.data?.items ?? [];

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="max-w-7xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DashboardSearchInput value={searchInput} onChange={setSearchInput} placeholder={t("searchPlaceholder")} label={t("searchAria")} preventFormEnter className="w-full sm:max-w-md" />
        <Button type="button" onClick={() => setCreateOpen(true)} className="h-10 cursor-pointer gap-2 rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black">
          <Plus aria-hidden="true" className="size-4" />
          <span>{t("reportAction")}</span>
        </Button>
      </div>

      <div role="tablist" aria-label={t("filterAria")} className="flex items-center gap-5 overflow-x-auto border-b border-line">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={statusTab === tab}
            onClick={() => { setStatusTab(tab); setPage(1); }}
            className={`cursor-pointer border-b-2 pb-2.5 text-xs font-semibold transition-colors ${statusTab === tab ? "border-ink text-ink" : "border-transparent text-faint hover:text-ink"}`}
          >
            {t(`tabs.${tab}`)}
          </button>
        ))}
      </div>

      {query.isLoading ? (
        <SectionLoading message={t("loading")} />
      ) : query.isError ? (
        <div role="alert" className="border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          <p>{t("loadError")}</p>
          <Button type="button" variant="outline" onClick={() => void query.refetch()} className="mt-3 rounded-none">{t("retry")}</Button>
        </div>
      ) : items.length === 0 ? (
        <EmptyStateBox icon={FileCheck} title={t("emptyTitle")} description={t("emptyDesc")} />
      ) : (
        <div className="space-y-4">
          {items.map((report) => <DebtReportCard key={report.id} report={report} />)}
          {(query.data?.totalPages ?? 1) > 1 && (
            <Pagination
              currentPage={query.data?.page ?? page}
              totalPages={query.data?.totalPages ?? 1}
              onPageChange={handlePageChange}
              totalItems={query.data?.totalItems ?? items.length}
              itemsPerPage={PAGE_SIZE}
              itemLabel={t("paginationLabel")}
            />
          )}
        </div>
      )}

      <CreateDebtReportModal open={createOpen} initialLeaseId={initialLeaseId} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
