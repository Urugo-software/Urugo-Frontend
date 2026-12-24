"use client";

import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { RentObligationDto } from "@/lib/api/renter-payments.api";
import {
  formatBillingMonth,
  formatMoveInPeriodRange,
  getObligationTimingTag,
  type RentSelectionErrorKey,
} from "@/utils/rent-month-selection";

const TIMING_TONE: Record<string, StatusTone> = {
  overdue: "danger",
  dueNow: "warning",
  upcoming: "info",
};

interface Props {
  selected: RentObligationDto[];
  effectiveAmount: number;
  validationError: RentSelectionErrorKey | null;
  onRemove: (id: string) => void;
}

export function SelectedMonthsSummary({ selected, effectiveAmount, validationError, onRemove }: Props) {
  const t = useTranslations("renter.payments.payRentLive");
  const locale = useLocale() as AppLocale;

  return (
    <Card className="rounded-none border-line bg-white py-0 shadow-2xs">
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-4 pt-4 pb-0 sm:px-5 sm:pt-5">
        <CardTitle className="text-sm font-semibold text-ink">
          {t("selectedMonthsTitle", { count: selected.length })}
        </CardTitle>
        <span className="font-epilogue text-base font-bold tabular-nums text-ink">
          {formatRwfLocalized(effectiveAmount, locale)}
        </span>
      </CardHeader>
      <CardContent className="space-y-3 p-4 sm:p-5">
        {selected.length === 0 ? (
          <p className="text-sm text-body">{t("noMonthsSelected")}</p>
        ) : (
          <ul className="divide-y divide-line border border-line">
            {selected.map((ob) => {
              const label = ob.isMoveInPeriodCharge
                ? t("moveInPeriodShortLabel", { range: formatMoveInPeriodRange(ob.periodStart, ob.periodEnd, locale) })
                : formatBillingMonth(ob.billingYear, ob.billingMonth, locale);
              const tag = getObligationTimingTag(ob);
              return (
                <li key={ob.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate font-medium text-ink">{label}</span>
                    <StatusBadge label={t(`timingTags.${tag}`)} tone={TIMING_TONE[tag] ?? "neutral"} />
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-epilogue font-semibold tabular-nums text-ink">
                      {formatRwfLocalized(ob.remainingBalance, locale)}
                    </span>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label={t("removeMonthAria", { month: label })}
                      onClick={() => onRemove(ob.id)}
                      className="size-8 rounded-none text-faint hover:bg-surface hover:text-ink"
                    >
                      <X aria-hidden="true" className="size-4" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {validationError && selected.length > 0 ? (
          <>
            <Separator />
            <p className="text-sm text-danger">{t(`validation.${validationError}`)}</p>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
