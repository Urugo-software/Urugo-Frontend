import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { PropertyLeaseMetrics } from "@/utils/landlord-tenancies";

interface PropertyTenancyStatsProps {
  metrics: PropertyLeaseMetrics;
  attentionCount: number;
}

export function PropertyTenancyStats({
  metrics,
  attentionCount,
}: PropertyTenancyStatsProps) {
  const t = useTranslations("landlord.tenancies.propertyView");
  const locale = useLocale() as AppLocale;

  const occupancyHelper =
    metrics.vacantUnits === 0
      ? t("fullyOccupied", { percent: metrics.occupancyPct })
      : metrics.vacantUnits === 1
        ? t("vacantSingle", { percent: metrics.occupancyPct, count: 1 })
        : t("vacantPlural", { percent: metrics.occupancyPct, count: metrics.vacantUnits });

  return (
    <section
      aria-label={t("statsAria")}
      className="grid grid-cols-1 gap-4 sm:grid-cols-3"
    >
      <div className="border border-line bg-white p-5 shadow-2xs">
        <span className="text-xs font-semibold uppercase tracking-wider text-faint">
          {t("occupancyLabel")}
        </span>
        <p className="mt-1.5 font-ibm text-xl font-bold text-ink">
          {t("unitsRatio", { occupied: metrics.occupiedUnits, total: metrics.totalUnits })}
        </p>
        <p className="mt-1 text-xs text-body">{occupancyHelper}</p>
      </div>

      <div className="border border-line bg-white p-5 shadow-2xs">
        <span className="text-xs font-semibold uppercase tracking-wider text-faint">
          {t("monthlyRentLabel")}
        </span>
        <p className="mt-1.5 font-ibm text-xl font-bold text-brand">
          {formatRwfLocalized(metrics.monthlyRentRollRwf, locale)}
        </p>
        <p className="mt-1 text-xs text-body">{t("fromActiveLeases")}</p>
      </div>

      <div className="border border-line bg-white p-5 shadow-2xs">
        <span className="text-xs font-semibold uppercase tracking-wider text-faint">
          {t("needsAttentionLabel")}
        </span>
        <p className="mt-1.5 font-ibm text-xl font-bold text-ink">{attentionCount}</p>
        <p className="mt-1 text-xs text-body">
          {attentionCount === 0 ? t("allGoodStanding") : t("attentionHelper")}
        </p>
      </div>
    </section>
  );
}
