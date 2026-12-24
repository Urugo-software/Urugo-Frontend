"use client";

import { CheckCircle2, Info } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
import type { AppLocale } from "@/i18n/config";
import type { RentObligationDto } from "@/lib/api/renter-payments.api";
import {
  formatBillingMonth,
  getCurrentMonthStatus,
  getSelectableMoveInObligations,
  getSelectableRegularObligations,
  MAX_SELECTED_OBLIGATIONS,
} from "@/utils/rent-month-selection";
import { MoveInPeriodChargeCard } from "./MoveInPeriodChargeCard";
import { RentPeriodPicker } from "./RentPeriodPicker";

interface Props {
  obligations: RentObligationDto[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export function ObligationSelectionList({ obligations, selectedIds, onToggle }: Props) {
  const t = useTranslations("renter.payments.payRentLive");
  const locale = useLocale() as AppLocale;
  const moveInObligations = getSelectableMoveInObligations(obligations);
  const regularObligations = getSelectableRegularObligations(obligations);
  const currentMonth = getCurrentMonthStatus(obligations);
  const selectedSet = new Set(selectedIds);
  const maxReached = selectedIds.length >= MAX_SELECTED_OBLIGATIONS;

  if (moveInObligations.length === 0 && regularObligations.length === 0) {
    return (
      <Card className="rounded-none border-line bg-white py-0 shadow-2xs">
        <CardContent className="px-5 py-8 text-center text-sm text-body">
          {t("allCaughtUp")}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {currentMonth.isCurrentMonthPaid ? (
        <div className="flex items-start gap-2.5 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700" />
          <span>
            {t("currentMonthPaidBanner", {
              month: formatBillingMonth(currentMonth.year, currentMonth.month, locale),
            })}
          </span>
        </div>
      ) : !currentMonth.hasDueOrOverdue ? (
        <div className="flex items-start gap-2.5 border border-line bg-surface/60 px-4 py-3 text-sm text-body">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
          <span>{t("nothingDueBanner")}</span>
        </div>
      ) : null}

      {moveInObligations.length > 0 ? (
        <section aria-label={t("moveInSectionTitle")} className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-faint">
            {t("moveInSectionTitle")}
          </h2>
          {moveInObligations.map((ob) => (
            <MoveInPeriodChargeCard
              key={ob.id}
              obligation={ob}
              checked={selectedSet.has(ob.id)}
              maxReached={maxReached}
              onToggle={onToggle}
            />
          ))}
        </section>
      ) : null}

      <RentPeriodPicker
        obligations={regularObligations}
        selectedIds={selectedIds}
        onAdd={onToggle}
      />
    </div>
  );
}
