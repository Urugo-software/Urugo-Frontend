import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { RentObligationDto } from "@/lib/api/renter-payments.api";
import {
  formatBillingMonthName,
  getEligibleBillingYears,
  getEligibleMonthsForYear,
  MAX_SELECTED_OBLIGATIONS,
} from "@/utils/rent-month-selection";

interface Props {
  obligations: RentObligationDto[];
  selectedIds: string[];
  onAdd: (id: string) => void;
}

export function RentPeriodPicker({ obligations, selectedIds, onAdd }: Props) {
  const t = useTranslations("renter.payments.payRentLive");
  const locale = useLocale() as AppLocale;
  const yearId = useId();
  const monthId = useId();
  const years = getEligibleBillingYears(obligations);
  const [chosenYear, setChosenYear] = useState<number | null>(null);
  const [chosenObId, setChosenObId] = useState<string>("");

  if (years.length === 0) return null;

  const activeYear =
    chosenYear !== null && years.includes(chosenYear) ? chosenYear : years[0]!;
  const monthOptions = getEligibleMonthsForYear(obligations, activeYear);
  const selectedSet = new Set(selectedIds);
  const maxReached = selectedIds.length >= MAX_SELECTED_OBLIGATIONS;

  const activeOb =
    monthOptions.find((ob) => ob.id === chosenObId) ??
    monthOptions.find((ob) => !selectedSet.has(ob.id)) ??
    monthOptions[0];
  const alreadySelected = activeOb ? selectedSet.has(activeOb.id) : false;
  const canAdd = Boolean(activeOb) && !alreadySelected && !maxReached;

  const handleYearChange = (nextYear: number) => {
    setChosenYear(nextYear);
    const nextMonths = getEligibleMonthsForYear(obligations, nextYear);
    const firstUnselected =
      nextMonths.find((ob) => !selectedSet.has(ob.id)) ?? nextMonths[0];
    setChosenObId(firstUnselected?.id ?? "");
  };

  return (
    <div className="space-y-3 border border-line bg-white p-4">
      <h3 className="text-sm font-semibold text-ink">{t("pickPeriodTitle")}</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[140px_1fr_auto] sm:items-end">
        <div className="space-y-1">
          <label htmlFor={yearId} className="block text-[13px] font-medium text-body">
            {t("selectYearLabel")}
          </label>
          <select
            id={yearId}
            value={activeYear}
            onChange={(e) => handleYearChange(Number(e.target.value))}
            className="h-10 w-full rounded-none border border-line bg-white px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor={monthId} className="block text-[13px] font-medium text-body">
            {t("selectMonthLabel")}
          </label>
          <select
            id={monthId}
            value={activeOb?.id ?? ""}
            onChange={(e) => setChosenObId(e.target.value)}
            className="h-10 w-full rounded-none border border-line bg-white px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {monthOptions.map((ob) => {
              const name = formatBillingMonthName(ob.billingYear, ob.billingMonth, locale);
              const amt = formatRwfLocalized(ob.remainingBalance, locale);
              const suffix = selectedSet.has(ob.id) ? ` (${t("monthAlreadyAdded")})` : "";
              return (
                <option key={ob.id} value={ob.id}>
                  {`${name} — ${amt}${suffix}`}
                </option>
              );
            })}
          </select>
        </div>

        <Button
          type="button"
          disabled={!canAdd}
          onClick={() => {
            if (activeOb && canAdd) onAdd(activeOb.id);
          }}
          className="h-10 rounded-none bg-brand px-5 text-sm font-semibold text-white hover:bg-brand/90 disabled:opacity-50"
        >
          {alreadySelected ? t("monthAlreadyAdded") : t("addMonthBtn")}
        </Button>
      </div>

      {maxReached ? (
        <p className="text-sm text-amber-800">
          {t("maxSelectedNotice", { max: MAX_SELECTED_OBLIGATIONS })}
        </p>
      ) : null}
    </div>
  );
}
