"use client";

import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { RentObligationDto } from "@/lib/api/renter-payments.api";
import {
  formatBillingMonth,
  formatMoveInPeriodRange,
  type RentSelectionErrorKey,
} from "@/utils/rent-month-selection";

interface Props {
  selected: RentObligationDto[];
  effectiveAmount: number;
  validationError: RentSelectionErrorKey | null;
  onRemove: (id: string) => void;
}

export function SelectedMonthsSummary({
  selected,
  effectiveAmount,
  validationError,
  onRemove,
}: Props) {
  const t = useTranslations("renter.payments.payRentLive");
  const locale = useLocale() as AppLocale;

  return (
    <section
      aria-label={t("selectedMonthsTitle", { count: selected.length })}
      className="space-y-3 border border-line bg-white p-4 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">
          {t("selectedMonthsTitle", { count: selected.length })}
        </h3>
        <span className="font-ibm text-sm font-bold tabular-nums text-ink">
          {formatRwfLocalized(effectiveAmount, locale)}
        </span>
      </div>

      {selected.length === 0 ? (
        <p className="text-sm text-body">{t("noMonthsSelected")}</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {selected.map((ob) => {
            const label = ob.isMoveInPeriodCharge
              ? t("moveInPeriodShortLabel", {
                  range: formatMoveInPeriodRange(ob.periodStart, ob.periodEnd, locale),
                })
              : formatBillingMonth(ob.billingYear, ob.billingMonth, locale);
            return (
              <li
                key={ob.id}
                className="inline-flex max-w-full flex-wrap items-center gap-2 border border-brand/30 bg-brand/5 px-3 py-1.5 text-[13px] text-ink transition-all duration-150"
              >
                <span className="min-w-0 break-words font-medium">{label}</span>
                <span className="font-ibm shrink-0 tabular-nums text-body">
                  {formatRwfLocalized(ob.remainingBalance, locale)}
                </span>
                <button
                  type="button"
                  aria-label={t("removeMonthAria", { month: label })}
                  onClick={() => onRemove(ob.id)}
                  className="-my-1.5 -mr-1.5 inline-flex size-10 shrink-0 items-center justify-center rounded-sm text-faint transition-colors hover:bg-brand-blue/15 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {validationError && selected.length > 0 ? (
        <p className="text-sm text-danger">{t(`validation.${validationError}`)}</p>
      ) : null}
    </section>
  );
}
