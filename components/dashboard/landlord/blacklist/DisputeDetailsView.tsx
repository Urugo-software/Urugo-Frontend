"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, ExternalLink, FileWarning } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { useLandlordDebtReport } from "@/hooks/query/renter-history.hooks";
import { getObligationPolicyTone } from "@/utils/rental-debt";
import { DebtReportActionModals, type DebtActionModalMode } from "./DebtReportActionModals";
import { DebtReportAuditSection } from "./DebtReportAuditSection";

export function DisputeDetailsView({ issueId }: { issueId: string }) {
  const t = useTranslations("landlord.renterHistory.live");
  const locale = useLocale() as AppLocale;
  const query = useLandlordDebtReport(issueId);
  const [modalMode, setModalMode] = useState<DebtActionModalMode>(null);

  if (query.isLoading) {
    return <main className="min-h-0 flex-1 overflow-y-auto p-6"><SectionLoading message={t("loading")} /></main>;
  }
  if (query.isError || !query.data) {
    return (
      <main className="min-h-0 flex-1 overflow-y-auto p-6">
        <EmptyStateBox icon={FileWarning} title={t("notFoundTitle")} description={t("notFoundDesc")} />
      </main>
    );
  }

  const report = query.data;
  const meta = getObligationPolicyTone(report.policy.effectiveState);
  const isOpen = !["SETTLED", "WITHDRAWN", "CLOSED"].includes(report.policy.effectiveState);

  return (
    <main className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 md:p-10">
      <Link href="/landlord/renter-history" className="inline-flex items-center gap-2 text-sm font-semibold text-body hover:text-ink">
        <ArrowLeft aria-hidden="true" className="size-4" />
        <span>{t("backToList")}</span>
      </Link>

      <section className="space-y-5 border border-line bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-ink">{report.renter.name}</h1>
              <StatusBadge label={t(`states.${report.policy.effectiveState}`)} tone={meta.tone} />
            </div>
            <p className="text-sm text-body">{report.lease.property.title} ({report.lease.property.propety_number})</p>
          </div>
          <p className="font-ibm text-2xl font-bold text-ink">{formatRwfLocalized(report.claimedAmount, locale)}</p>
        </div>

        <p className="border-t border-line pt-4 text-sm leading-relaxed text-body">{report.explanation}</p>

        <dl className="grid grid-cols-1 gap-4 border-t border-line pt-4 text-xs sm:grid-cols-3">
          <div>
            <dt className="font-semibold uppercase text-faint">{t("unpaidPeriodLabel")}</dt>
            <dd className="mt-1 font-semibold text-ink">
              {t("periodRange", { start: formatDateLocalized(report.periodStart, locale), end: formatDateLocalized(report.periodEnd, locale) })}
            </dd>
          </div>
          <div>
            <dt className="font-semibold uppercase text-faint">{t("restrictionLabel")}</dt>
            <dd className="mt-1 font-semibold text-ink">
              {report.policy.isRestricting ? t("restrictionActive") : report.policy.disputeSuspended ? t("restrictionSuspended") : t("restrictionCleared")}
            </dd>
          </div>
          <div>
            <dt className="font-semibold uppercase text-faint">{t("filedAtLabel")}</dt>
            <dd className="mt-1 font-semibold text-ink">{formatDateLocalized(report.createdAt, locale)}</dd>
          </div>
        </dl>

        {report.disputedAt && (
          <div className="space-y-1.5 border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-950">
            <p className="inline-flex items-center gap-1.5 font-bold"><Clock aria-hidden="true" className="size-4" />{t("disputeWindowHeading")}</p>
            <p>{t("disputeWindowDates", { start: formatDateLocalized(report.disputedAt, locale), end: report.disputeExpiresAt ? formatDateLocalized(report.disputeExpiresAt, locale) : "—" })}</p>
            {report.disputeReason && <p className="text-body">{report.disputeReason}</p>}
            <p className="text-faint">{t("privateResolutionNote")}</p>
          </div>
        )}

        {report.evidenceUrls.length > 0 && (
          <div className="space-y-1.5 border-t border-line pt-4 text-xs">
            <h2 className="font-semibold uppercase text-faint">{t("evidenceHeading")}</h2>
            {report.evidenceUrls.map((url) => (
              <a key={url} href={url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 font-medium text-brand-blue hover:underline">
                <ExternalLink aria-hidden="true" className="size-3.5" />
                <span className="truncate">{url}</span>
              </a>
            ))}
          </div>
        )}

        {isOpen && (
          <div className="flex flex-wrap gap-2 border-t border-line pt-4">
            <Button type="button" onClick={() => setModalMode("settle")} className="rounded-none bg-ink text-xs text-white hover:bg-black">{t("actions.settleBtn")}</Button>
            <Button type="button" variant="outline" onClick={() => setModalMode("correct")} className="rounded-none text-xs">{t("actions.correctBtn")}</Button>
            <Button type="button" variant="outline" onClick={() => setModalMode("withdraw")} className="rounded-none text-xs text-rose-700 hover:bg-rose-50">{t("actions.withdrawBtn")}</Button>
          </div>
        )}
      </section>

      <DebtReportAuditSection logs={report.auditLogs} />
      <DebtReportActionModals report={report} mode={modalMode} onClose={() => setModalMode(null)} />
    </main>
  );
}
