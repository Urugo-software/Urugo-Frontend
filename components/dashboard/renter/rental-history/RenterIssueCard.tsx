"use client";

import { Clock, ExternalLink, ShieldAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { RenterDebtReportDto } from "@/api/renter-history.api";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { getObligationPolicyTone } from "@/utils/rental-debt";
import { RenterIssueResolutionNotes } from "./RenterIssueResolutionNotes";

interface RenterIssueCardProps {
  report: RenterDebtReportDto;
  onDispute: (report: RenterDebtReportDto) => void;
}

export function RenterIssueCard({ report, onDispute }: RenterIssueCardProps) {
  const t = useTranslations("renter.rentalHistory.live");
  const locale = useLocale() as AppLocale;
  const meta = getObligationPolicyTone(report.policy.effectiveState);
  const unitName = report.lease.unit?.displayName?.trim();

  const restrictionText = report.policy.isRestricting
    ? t("restriction.active")
    : report.policy.disputeSuspended
      ? t("restriction.suspended")
      : t("restriction.cleared");

  return (
    <article className="space-y-4 border border-line bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-ink">
              {report.lease.property.title}{unitName ? ` · ${unitName}` : ""}
            </h3>
            <StatusBadge label={t(`states.${report.policy.effectiveState}`)} tone={meta.tone} />
          </div>
          <p className="text-sm text-body">
            {t("card.periodRange", {
              start: formatDateLocalized(report.periodStart, locale),
              end: formatDateLocalized(report.periodEnd, locale),
            })}{" "}
            &middot; {t("card.landlordLabel")}{" "}
            <strong className="font-semibold text-ink">{report.landlord.name}</strong>
          </p>
        </div>
        <div className="text-left sm:text-right">
          <span className="block font-ibm text-lg font-bold text-ink">{formatRwfLocalized(report.claimedAmount, locale)}</span>
          <span className="text-sm font-medium text-faint">{restrictionText}</span>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-body">{t(`stateHints.${report.policy.effectiveState}`)}</p>

      <div className="space-y-2 text-sm">
        <div className="border-l-2 border-line bg-surface/50 px-3.5 py-2.5">
          <span className="block font-semibold uppercase tracking-wider text-faint">
            {t("card.reportedOn", { date: formatDateLocalized(report.createdAt, locale) })}
          </span>
          <p className="mt-1 text-sm text-ink">{report.explanation}</p>
        </div>

        {report.disputedAt && (
          <div className="space-y-1.5 border-l-2 border-amber-500 bg-amber-50/50 px-3.5 py-2.5 text-amber-950">
            <p className="inline-flex items-center gap-1.5 font-semibold">
              <Clock aria-hidden="true" className="size-3.5" />
              {t("card.disputeWindow", {
                start: formatDateLocalized(report.disputedAt, locale),
                end: report.disputeExpiresAt ? formatDateLocalized(report.disputeExpiresAt, locale) : "—",
              })}
            </p>
            {report.disputeReason && <p className="text-sm text-ink">{report.disputeReason}</p>}
            {report.disputeEvidenceUrls.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {report.disputeEvidenceUrls.map((url, idx) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 border border-amber-200 bg-white px-2.5 py-1 text-[13px] font-medium text-brand-blue hover:underline">
                    <ExternalLink aria-hidden="true" className="size-3" />
                    <span>{t("card.disputeEvidenceLink", { index: idx + 1 })}</span>
                  </a>
                ))}
              </div>
            )}
          </div>
        )}

        <RenterIssueResolutionNotes report={report} />

        {report.evidenceUrls.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {report.evidenceUrls.map((url, idx) => (
              <a key={url} href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 border border-line bg-surface/40 px-2.5 py-1 text-[13px] font-medium text-brand-blue hover:underline">
                <ExternalLink aria-hidden="true" className="size-3" />
                <span>{t("card.evidenceLink", { index: idx + 1 })}</span>
              </a>
            ))}
          </div>
        )}
      </div>

      {report.policy.canDispute && (
        <div className="flex items-center justify-end border-t border-line pt-4">
          <Button type="button" variant="outline" onClick={() => onDispute(report)} className="h-9 cursor-pointer rounded-none text-[13px] font-semibold">
            <ShieldAlert aria-hidden="true" className="size-4" />
            <span>{t("card.disputeBtn")}</span>
          </Button>
        </div>
      )}
    </article>
  );
}
