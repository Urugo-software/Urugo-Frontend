import { getLocale, getTranslations } from "next-intl/server";

import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { MoveInCost, PropertyCostSummary, RecurringCost } from "@/types/properties";

interface PaymentCostBreakdownProps {
  moveInCosts: MoveInCost[];
  recurringCosts: RecurringCost[];
  costSummary?: PropertyCostSummary;
}

const COST_LABEL_KEYS = {
  "first month rent": "firstMonthRent",
  "rent upfront (2 months)": "rentUpfront2Months",
  "security deposit": "securityDeposit",
  "security deposit (1 month)": "securityDeposit1Month",
  "monthly rent": "monthlyRent",
  water: "water",
  electricity: "electricity",
  wifi: "wifi",
  security: "compoundSecurity",
  "compound security": "compoundSecurity",
  garbage_collection: "wasteCollection",
  "waste collection": "wasteCollection",
  parking: "privateParking",
  compound_maintenance: "compoundMaintenance",
  "water & wifi": "waterAndWifi",
  "home internet": "homeInternet",
} as const;

export default async function PaymentCostBreakdown({
  moveInCosts,
  recurringCosts,
  costSummary,
}: PaymentCostBreakdownProps) {
  const [t, locale] = await Promise.all([getTranslations("properties"), getLocale()]);
  const appLocale = locale as AppLocale;

  const resolveCostLabel = (label: string) => {
    const key = COST_LABEL_KEYS[label.trim().toLowerCase() as keyof typeof COST_LABEL_KEYS];
    return key ? t(`costLabels.${key}`) : label;
  };

  const validMoveInCosts = moveInCosts.filter((c) => Number.isFinite(c.amount) && c.amount > 0);
  const moveInTotal = validMoveInCosts.reduce((sum, cost) => sum + cost.amount, 0);
  const fallbackMonthlyRent = recurringCosts.find((c) => c.label.trim().toLowerCase() === "monthly rent" && c.amount > 0)?.amount ?? null;
  const monthlyRent = costSummary?.monthlyRent ?? fallbackMonthlyRent;
  const includedInRent = costSummary?.includedInRent ?? [];
  const paidSeparately = costSummary?.paidSeparately ?? [];
  const coveredByLandlord = costSummary?.coveredByLandlord ?? [];
  const notSpecifiedCustom = costSummary?.notSpecifiedCustom ?? [];

  const hasMonthlyContent =
    (monthlyRent !== null && monthlyRent > 0) ||
    includedInRent.length > 0 ||
    paidSeparately.length > 0 ||
    coveredByLandlord.length > 0 ||
    notSpecifiedCustom.length > 0;

  if (validMoveInCosts.length === 0 && !hasMonthlyContent) {
    return null;
  }

  return (
    <section className="space-y-6">
      <h2 className="text-lg font-extrabold text-ink">{t("details.costs.heading")}</h2>

      {hasMonthlyContent && (
        <div className="overflow-hidden border border-line bg-white">
          {monthlyRent !== null && monthlyRent > 0 && (
            <div className="flex items-center justify-between gap-4 border-b border-line px-4.5 py-3.5 text-sm last:border-b-0">
              <span className="font-semibold text-ink">{t("costLabels.monthlyRent")}</span>
              <span className="shrink-0 font-mono font-bold tabular-nums text-ink">
                {formatRwfLocalized(monthlyRent, appLocale)}
              </span>
            </div>
          )}

          {includedInRent.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4.5 py-3.5 text-sm last:border-b-0">
              <span className="text-body">{t("details.costs.includedInRent")}</span>
              <span className="font-medium text-ink">{includedInRent.map(resolveCostLabel).join(", ")}</span>
            </div>
          )}

          {paidSeparately.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4.5 py-3.5 text-sm last:border-b-0">
              <span className="text-body">{t("details.costs.paidSeparately")}</span>
              <span className="font-medium text-ink">{paidSeparately.map(resolveCostLabel).join(", ")}</span>
            </div>
          )}

          {coveredByLandlord.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4.5 py-3.5 text-sm last:border-b-0">
              <span className="text-body">{t("details.costs.coveredByLandlord")}</span>
              <span className="font-medium text-ink">{coveredByLandlord.map(resolveCostLabel).join(", ")}</span>
            </div>
          )}

          {notSpecifiedCustom.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4.5 py-3.5 text-sm last:border-b-0">
              <span className="text-body">{t("details.costs.notSpecified")}</span>
              <span className="font-medium text-ink">{notSpecifiedCustom.map(resolveCostLabel).join(", ")}</span>
            </div>
          )}
        </div>
      )}

      {validMoveInCosts.length > 0 && (
        <div>
          <h3 className="mb-3 text-sm font-bold tracking-tight text-ink">{t("details.costs.beforeMovingIn")}</h3>
          <div className="overflow-hidden border border-line bg-white">
            {validMoveInCosts.map((cost, index) => (
              <div key={`${cost.label}-${index}`} className="flex items-center justify-between gap-4 border-b border-line px-4.5 py-3.5 text-sm last:border-b-0">
                <span className="text-body">{resolveCostLabel(cost.label)}</span>
                <span className="shrink-0 font-mono font-semibold tabular-nums text-ink">{formatRwfLocalized(cost.amount, appLocale)}</span>
              </div>
            ))}
            {validMoveInCosts.length > 0 && costSummary?.canCalculateMoveInTotal !== false && (
              <div className="flex items-center justify-between gap-4 bg-surface px-4.5 py-3.5 text-sm font-bold">
                <span className="text-ink">{t("details.costs.totalToMoveIn")}</span>
                <span className="shrink-0 font-mono tabular-nums text-ink">{formatRwfLocalized(moveInTotal, appLocale)}</span>
              </div>
            )}
          </div>
        </div>
      )}

      <p className="text-[13px] text-faint">{t("details.costs.disclaimer")}</p>
    </section>
  );
}
