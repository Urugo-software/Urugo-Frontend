import Link from "next/link";
import { ArrowRight, Clock, ShieldAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LandlordDebtReportDto } from "@/api/renter-history.api";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { getObligationPolicyTone } from "@/utils/rental-debt";

interface DebtReportCardProps {
  report: LandlordDebtReportDto;
}

export function DebtReportCard({ report }: DebtReportCardProps) {
  const t = useTranslations("landlord.renterHistory.live");
  const locale = useLocale() as AppLocale;
  const meta = getObligationPolicyTone(report.policy.effectiveState);
  const unitName = report.lease.unit?.displayName?.trim();

  return (
    <article className="border border-line bg-white p-5 shadow-2xs transition-colors hover:border-ink/40">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-ink">{report.renter.name}</h3>
            <StatusBadge
              label={t(`states.${report.policy.effectiveState}`)}
              tone={meta.tone}
            />
          </div>
          <p className="text-xs text-body">
            {report.lease.property.title}
            {unitName ? ` · ${unitName}` : ""} ({report.lease.property.propety_number})
          </p>
        </div>
        <p className="font-ibm text-base font-bold text-ink">
          {formatRwfLocalized(report.claimedAmount, locale)}
        </p>
      </div>

      <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-body">
        {report.explanation}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3 text-xs text-faint">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            {t("periodRange", {
              start: formatDateLocalized(report.periodStart, locale),
              end: formatDateLocalized(report.periodEnd, locale),
            })}
          </span>
          {report.policy.disputeSuspended && report.disputeExpiresAt && (
            <span className="inline-flex items-center gap-1 font-medium text-amber-800">
              <Clock aria-hidden="true" className="size-3.5" />
              {t("hiddenUntil", {
                date: formatDateLocalized(report.disputeExpiresAt, locale),
              })}
            </span>
          )}
          {report.policy.disputeExpiredUnresolved && (
            <span className="inline-flex items-center gap-1 font-medium text-rose-700">
              <ShieldAlert aria-hidden="true" className="size-3.5" />
              {t("disputeExpiredNote")}
            </span>
          )}
        </div>

        <Link
          href={`/landlord/renter-history/${encodeURIComponent(report.id)}`}
          className="inline-flex items-center gap-1 font-semibold text-ink hover:underline"
        >
          <span>{t("viewDetails")}</span>
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}
