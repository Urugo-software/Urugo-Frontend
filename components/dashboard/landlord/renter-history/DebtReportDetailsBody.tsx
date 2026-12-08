import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LandlordDebtReportDto } from "@/api/renter-history.api";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { getObligationPolicyTone } from "@/utils/rental-debt";
import { DebtReportEvidenceList } from "./DebtReportEvidenceList";

export function DebtReportDetailsBody({ report }: { report: LandlordDebtReportDto }) {
  const t = useTranslations("landlord.renterHistory.live");
  const locale = useLocale() as AppLocale;
  const meta = getObligationPolicyTone(report.policy.effectiveState);
  const unitName = report.lease.unit?.displayName?.trim();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-ink">{report.renter.name}</h1>
            <StatusBadge label={t(`states.${report.policy.effectiveState}`)} tone={meta.tone} />
          </div>
          <p className="text-sm text-body">
            {report.lease.property.title}{unitName ? ` · ${unitName}` : ""} ({report.lease.property.propety_number})
          </p>
        </div>
        <div className="text-left sm:text-right">
          <p className="font-ibm text-2xl font-bold text-ink">{formatRwfLocalized(report.claimedAmount, locale)}</p>
          {report.calculationType === "FULL_MONTHS" && report.monthlyRent && report.unpaidMonths && (
            <p className="mt-0.5 text-xs text-faint">
              {t("calculationBreakdown", {
                months: report.unpaidMonths,
                monthlyRent: formatRwfLocalized(report.monthlyRent, locale),
              })}
            </p>
          )}
        </div>
      </div>

      {report.adjustmentExplanation && (
        <div className="border-l-2 border-ink/40 bg-surface/60 px-3.5 py-2.5 text-xs text-body">
          <span className="font-semibold uppercase tracking-wider text-faint">{t("adjustmentHeading")}: </span>
          <span className="text-ink">{report.adjustmentExplanation}</span>
        </div>
      )}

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
        <div className="space-y-2 border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-950">
          <p className="inline-flex items-center gap-1.5 font-bold"><Clock aria-hidden="true" className="size-4" />{t("disputeWindowHeading")}</p>
          <p>{t("disputeWindowDates", { start: formatDateLocalized(report.disputedAt, locale), end: report.disputeExpiresAt ? formatDateLocalized(report.disputeExpiresAt, locale) : "—" })}</p>
          {report.disputeReason && <p className="text-ink">{report.disputeReason}</p>}
          <DebtReportEvidenceList
            heading={t("disputeEvidenceHeading")}
            urls={report.disputeEvidenceUrls}
            headingClassName="font-semibold uppercase text-amber-900"
          />
          <p className="text-faint">{t("privateResolutionNote")}</p>
        </div>
      )}

      {report.settledAt && (
        <div className="space-y-1 border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-950">
          <p className="inline-flex items-center gap-1.5 font-bold">
            <CheckCircle2 aria-hidden="true" className="size-4 text-emerald-700" />
            {t("settledOnHeading", { date: formatDateLocalized(report.settledAt, locale) })}
          </p>
          {report.settlementNotes && <p className="text-body">{report.settlementNotes}</p>}
        </div>
      )}

      {report.withdrawnAt && (
        <div className="space-y-1 border border-line bg-surface/60 p-4 text-xs text-ink">
          <p className="inline-flex items-center gap-1.5 font-bold">
            <XCircle aria-hidden="true" className="size-4 text-faint" />
            {t("withdrawnOnHeading", { date: formatDateLocalized(report.withdrawnAt, locale) })}
          </p>
          {report.withdrawalReason && <p className="text-body">{report.withdrawalReason}</p>}
        </div>
      )}

      {report.evidenceUrls.length > 0 && (
        <div className="border-t border-line pt-4">
          <DebtReportEvidenceList heading={t("evidenceHeading")} urls={report.evidenceUrls} />
        </div>
      )}
    </div>
  );
}
