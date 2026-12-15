import { CheckCircle2, XCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { RenterDebtReportDto } from "@/api/renter-history.api";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized } from "@/i18n/formatting";

export function RenterIssueResolutionNotes({ report }: { report: RenterDebtReportDto }) {
  const t = useTranslations("renter.rentalHistory.live.card");
  const locale = useLocale() as AppLocale;

  return (
    <>
      {report.settledAt && (
        <div className="space-y-1 border-l-2 border-emerald-500 bg-emerald-50/50 px-3.5 py-2.5 text-emerald-950">
          <p className="inline-flex items-center gap-1.5 font-semibold">
            <CheckCircle2 aria-hidden="true" className="size-3.5 text-emerald-700" />
            {t("settledOn", { date: formatDateLocalized(report.settledAt, locale) })}
          </p>
          {report.settlementNotes && <p className="text-sm text-body">{report.settlementNotes}</p>}
        </div>
      )}
      {report.withdrawnAt && (
        <div className="space-y-1 border-l-2 border-line bg-surface/60 px-3.5 py-2.5 text-ink">
          <p className="inline-flex items-center gap-1.5 font-semibold">
            <XCircle aria-hidden="true" className="size-3.5 text-faint" />
            {t("withdrawnOn", { date: formatDateLocalized(report.withdrawnAt, locale) })}
          </p>
          {report.withdrawalReason && <p className="text-sm text-body">{report.withdrawalReason}</p>}
        </div>
      )}
    </>
  );
}
