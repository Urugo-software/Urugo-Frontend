import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { ApiAdminAnalyticsReportDto, ApiDeltaMetricDto } from "@/lib/api/admin-platform.api";

function formatDelta(metric: ApiDeltaMetricDto, vsLabel: string): string {
  const sign = metric.absoluteChange > 0 ? "+" : "";
  if (metric.percentChange === null) {
    return `${sign}${metric.absoluteChange} ${vsLabel} (${metric.previous})`;
  }
  return `${sign}${metric.absoluteChange} (${sign}${metric.percentChange}%) ${vsLabel}`;
}

export function AnalyticsExecutiveSummary({ report }: { report: ApiAdminAnalyticsReportDto }) {
  const t = useTranslations("admin.analyticsReport");
  const locale = useLocale() as AppLocale;
  const { summary } = report;
  const vsLabel = t("vsPriorPeriod");

  const cards = [
    { label: t("newUsers"), value: String(summary.newUsers.current), helper: formatDelta(summary.newUsers, vsLabel), color: "#0d9488" },
    { label: t("newProperties"), value: String(summary.newProperties.current), helper: formatDelta(summary.newProperties, vsLabel), color: "#059669" },
    { label: t("newLeases"), value: String(summary.newLeases.current), helper: formatDelta(summary.newLeases, vsLabel), color: "#7c3aed" },
    { label: t("collectionRate"), value: `${summary.collectionRate}%`, helper: `${formatRwfLocalized(summary.totalCollectedRwf, locale)} / ${formatRwfLocalized(summary.totalExpectedRwf, locale)}`, color: "#059669" },
    { label: t("outstandingObligations"), value: formatRwfLocalized(summary.outstandingObligationsRwf, locale), helper: t("ledgerDerived"), color: "#d97706" },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((card) => (
        <div key={card.label} className="border border-line bg-white p-4 shadow-2xs" style={{ borderTopWidth: 3, borderTopColor: card.color }}>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">{card.label}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-ink">{card.value}</p>
          <p className="mt-1 text-xs tabular-nums text-body">{card.helper}</p>
        </div>
      ))}
    </div>
  );
}
