"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileWarning } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button, buttonVariants } from "@/components/ui/button";
import { useLandlordDebtReport } from "@/hooks/query/renter-history.hooks";
import { cn } from "@/lib/utils";
import { extractApiErrorStatus } from "@/utils/rental-debt";
import { DebtReportActionModals, type DebtActionModalMode } from "./DebtReportActionModals";
import { DebtReportAuditSection } from "./DebtReportAuditSection";
import { DebtReportDetailsBody } from "./DebtReportDetailsBody";

export function DisputeDetailsView({ issueId }: { issueId: string }) {
  const t = useTranslations("landlord.renterHistory.live");
  const query = useLandlordDebtReport(issueId);
  const [modalMode, setModalMode] = useState<DebtActionModalMode>(null);

  if (query.isLoading) {
    return <SectionLoading message={t("loading")} />;
  }

  if (query.isError) {
    const isNotFound = extractApiErrorStatus(query.error) === 404;
    return (
      <div className="max-w-3xl space-y-4">
        <Link href="/landlord/renter-history" className="inline-flex items-center gap-2 text-sm font-semibold text-body hover:text-ink">
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>{t("backToList")}</span>
        </Link>
        <EmptyStateBox
          icon={FileWarning}
          title={isNotFound ? t("notFoundTitle") : t("loadDetailErrorTitle")}
          description={isNotFound ? t("notFoundDesc") : t("loadDetailErrorDesc")}
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {!isNotFound && (
                <Button type="button" variant="outline" onClick={() => void query.refetch()} className="rounded-none text-xs">
                  {t("retry")}
                </Button>
              )}
              <Link href="/landlord/renter-history" className={cn(buttonVariants({ variant: "default" }), "rounded-none text-xs")}>
                {t("backToList")}
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  if (!query.data) {
    return (
      <EmptyStateBox
        icon={FileWarning}
        title={t("notFoundTitle")}
        description={t("notFoundDesc")}
      />
    );
  }

  const report = query.data;
  const isOpen = !["SETTLED", "WITHDRAWN", "CLOSED"].includes(report.policy.effectiveState);

  return (
    <div className="max-w-5xl space-y-6">
      <Link href="/landlord/renter-history" className="inline-flex items-center gap-2 text-sm font-semibold text-body hover:text-ink">
        <ArrowLeft aria-hidden="true" className="size-4" />
        <span>{t("backToList")}</span>
      </Link>

      <section className="space-y-5 border border-line bg-white p-6 shadow-2xs">
        <DebtReportDetailsBody report={report} />

        {isOpen && (
          <div className="flex flex-wrap gap-2 border-t border-line pt-4">
            <Button type="button" onClick={() => setModalMode("settle")} className="rounded-none bg-ink text-xs text-white hover:bg-black">
              {t("actions.settleBtn")}
            </Button>
            <Button type="button" variant="outline" onClick={() => setModalMode("correct")} className="rounded-none text-xs">
              {t("actions.correctBtn")}
            </Button>
            <Button type="button" variant="outline" onClick={() => setModalMode("withdraw")} className="rounded-none text-xs text-rose-700 hover:bg-rose-50">
              {t("actions.withdrawBtn")}
            </Button>
          </div>
        )}
      </section>

      <DebtReportAuditSection logs={report.auditLogs} />
      <DebtReportActionModals
        key={`${modalMode ?? "closed"}-${report.id}-${report.updatedAt}`}
        report={report}
        mode={modalMode}
        onClose={() => setModalMode(null)}
      />
    </div>
  );
}
