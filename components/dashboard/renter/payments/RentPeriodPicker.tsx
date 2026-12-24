import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { RentObligationDto } from "@/lib/api/renter-payments.api";
import {
  formatBillingMonthName,
  getObligationTimingTag,
  getSelectableBillingYears,
  getSelectableMonthsForYear,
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
  const years = getSelectableBillingYears(obligations);
  const [chosenYear, setChosenYear] = useState<number | null>(null);
  const [chosenObId, setChosenObId] = useState<string>("");

  if (years.length === 0) return null;

  const activeYear = chosenYear !== null && years.includes(chosenYear) ? chosenYear : years[0]!;
  const monthOptions = getSelectableMonthsForYear(obligations, activeYear);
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
    const nextMonths = getSelectableMonthsForYear(obligations, nextYear);
    const firstUnselected = nextMonths.find((ob) => !selectedSet.has(ob.id)) ?? nextMonths[0];
    setChosenObId(firstUnselected?.id ?? "");
  };

  return (
    <Card className="rounded-none border-line bg-white py-0 shadow-2xs">
      <CardHeader className="px-4 pt-4 pb-0 sm:px-5 sm:pt-5">
        <CardTitle className="text-sm font-semibold text-ink">{t("pickPeriodTitle")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[130px_1fr_auto] sm:items-end">
          <div className="space-y-1.5">
            <Label htmlFor={yearId} className="text-xs font-medium uppercase tracking-wide text-faint">
              {t("selectYearLabel")}
            </Label>
            <select
              id={yearId}
              value={activeYear}
              onChange={(e) => handleYearChange(Number(e.target.value))}
              className="h-10 w-full rounded-none border border-line bg-white px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={monthId} className="text-xs font-medium uppercase tracking-wide text-faint">
              {t("selectMonthLabel")}
            </Label>
            <select
              id={monthId}
              value={activeOb?.id ?? ""}
              onChange={(e) => setChosenObId(e.target.value)}
              className="h-10 w-full rounded-none border border-line bg-white px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {monthOptions.map((ob) => {
                const name = formatBillingMonthName(ob.billingYear, ob.billingMonth, locale);
                const amt = formatRwfLocalized(ob.remainingBalance, locale);
                const tag = t(`timingTags.${getObligationTimingTag(ob)}`);
                const suffix = selectedSet.has(ob.id) ? ` · ${t("monthAlreadyAdded")}` : "";
                return <option key={ob.id} value={ob.id}>{`${name} — ${amt} (${tag})${suffix}`}</option>;
              })}
            </select>
          </div>

          <Button
            type="button"
            disabled={!canAdd}
            onClick={() => { if (activeOb && canAdd) onAdd(activeOb.id); }}
            className="h-10 rounded-none bg-brand px-5 text-sm font-semibold text-white hover:bg-brand/90 disabled:opacity-50"
          >
            {alreadySelected ? t("monthAlreadyAdded") : t("addMonthBtn")}
          </Button>
        </div>

        {maxReached ? (
          <p className="text-sm text-amber-800">{t("maxSelectedNotice", { max: MAX_SELECTED_OBLIGATIONS })}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
