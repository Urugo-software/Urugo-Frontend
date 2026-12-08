import { AlertTriangle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { LandlordRenterObligationStatus } from "@/types/landlord-renter";

interface RenterObligationBannerProps {
  obligationStatus: LandlordRenterObligationStatus;
}

export function RenterObligationBanner({ obligationStatus }: RenterObligationBannerProps) {
  const t = useTranslations("landlord.renters.detail.obligation");
  const locale = useLocale() as AppLocale;

  if (!obligationStatus || obligationStatus.activeReportCount === 0) {
    return null;
  }

  return (
    <section
      role="status"
      className="space-y-3 border border-amber-300 bg-amber-50/60 p-5 text-xs text-amber-950 shadow-2xs"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber-700" />
        <div className="space-y-0.5">
          <h2 className="text-sm font-bold text-amber-950">
            {t("bannerTitle", { count: obligationStatus.activeReportCount })}
          </h2>
          <p className="text-amber-900">{t("bannerDesc")}</p>
        </div>
      </div>

      <ul className="divide-y divide-amber-200/80 border border-amber-200 bg-white/90">
        {obligationStatus.activeReports.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
            <span className="font-ibm font-bold text-ink">
              {formatRwfLocalized(item.claimedAmount, locale)}
            </span>
            <span className="text-body">
              {t("periodRange", {
                start: formatDateLocalized(item.periodStart, locale),
                end: formatDateLocalized(item.periodEnd, locale),
              })}
            </span>
            <span className="text-faint">
              {t("reportedOn", { date: formatDateLocalized(item.reportedAt, locale) })}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
