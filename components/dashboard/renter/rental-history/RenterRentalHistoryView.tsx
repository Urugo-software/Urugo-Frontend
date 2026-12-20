"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RenterDebtReportDto } from "@/api/renter-history.api";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import { useRenterDebtReports } from "@/hooks/query/renter-history.hooks";
import { cn } from "@/lib/utils";
import { DisputeIssueModal } from "./DisputeIssueModal";
import { RenterIssueCard } from "./RenterIssueCard";

type HistoryFilter = "ALL" | "ACTIVE" | "DISPUTED" | "RESOLVED";

export function RenterRentalHistoryView() {
  const t = useTranslations("renter.rentalHistory.live");
  const [filter, setFilter] = useState<HistoryFilter>("ALL");
  const [page, setPage] = useState(1);
  const [disputeTarget, setDisputeTarget] = useState<RenterDebtReportDto | null>(null);

  const query = useRenterDebtReports({ page, pageSize: 20 });
  const reports = query.data?.items ?? [];
  const totalPages = query.data?.totalPages ?? 1;

  const activeRestrictingCount = reports.filter((r) => r.policy.isRestricting).length;
  const suspendedCount = reports.filter((r) => r.policy.disputeSuspended).length;
  const resolvedCount = reports.filter((r) => ["SETTLED", "WITHDRAWN", "CLOSED"].includes(r.policy.effectiveState)).length;

  const filtered = reports.filter((r) => {
    if (filter === "ACTIVE") return r.policy.isRestricting;
    if (filter === "DISPUTED") return r.policy.disputeSuspended;
    if (filter === "RESOLVED") return ["SETTLED", "WITHDRAWN", "CLOSED"].includes(r.policy.effectiveState);
    return true;
  });

  const tabs: Array<{ id: HistoryFilter; label: string }> = [
    { id: "ALL", label: t("tabs.all") },
    { id: "ACTIVE", label: t("tabs.active") },
    { id: "DISPUTED", label: t("tabs.disputed") },
    { id: "RESOLVED", label: t("tabs.resolved") },
  ];

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{t("title")}</h2>
        <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="border border-line bg-white p-4 shadow-2xs">
          <span className="text-[13px] font-semibold uppercase tracking-wider text-faint">{t("stats.activeRestrictions")}</span>
          <p className={`mt-2 font-ibm text-xl font-bold ${activeRestrictingCount > 0 ? "text-rose-700" : "text-success"}`}>{activeRestrictingCount}</p>
          <p className="mt-1 text-sm text-body">{t("stats.activeRestrictionsHint")}</p>
        </div>
        <div className="border border-line bg-white p-4 shadow-2xs">
          <span className="text-[13px] font-semibold uppercase tracking-wider text-faint">{t("stats.suspended")}</span>
          <p className="mt-2 font-ibm text-xl font-bold text-amber-700">{suspendedCount}</p>
          <p className="mt-1 text-sm text-body">{t("stats.suspendedHint")}</p>
        </div>
        <div className="border border-line bg-white p-4 shadow-2xs">
          <span className="text-[13px] font-semibold uppercase tracking-wider text-faint">{t("stats.resolved")}</span>
          <p className="mt-2 font-ibm text-xl font-bold text-ink">{resolvedCount}</p>
          <p className="mt-1 text-sm text-body">{t("stats.resolvedHint")}</p>
        </div>
      </div>

      <div role="tablist" aria-label={t("tabs.ariaLabel")} className="flex items-center gap-6 overflow-x-auto border-b border-line">
        {tabs.map((tab) => (
          <button key={tab.id} type="button" role="tab" aria-selected={filter === tab.id} onClick={() => setFilter(tab.id)} className={cn("-mb-px cursor-pointer whitespace-nowrap border-b-2 pb-3 pt-1 text-sm transition-colors", filter === tab.id ? "border-ink font-semibold text-ink" : "border-transparent font-medium text-body hover:text-ink")}>
            {tab.label}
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
      ) : filtered.length === 0 ? (
        <EmptyStateBox icon={ShieldCheck} title={t("emptyTitle")} description={t("emptyDescription")} />
      ) : (
        <div className="space-y-4">
          {filtered.map((report) => (
            <RenterIssueCard key={report.id} report={report} onDispute={setDisputeTarget} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-line pt-4 text-sm text-body">
          <span>{t("pageLabel", { page, total: totalPages })}</span>
          <div className="flex gap-2">
            <Button type="button" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="h-8 rounded-none px-3 text-[13px]">{t("prevPage")}</Button>
            <Button type="button" variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="h-8 rounded-none px-3 text-[13px]">{t("nextPage")}</Button>
          </div>
        </div>
      )}

      <DisputeIssueModal
        key={disputeTarget?.id ?? "closed"}
        report={disputeTarget}
        onClose={() => setDisputeTarget(null)}
      />
    </div>
  );
}
