"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { RentObligationDto } from "@/lib/api/renter-payments.api";
import { cn } from "@/lib/utils";
import {
  filterObligationsByYear,
  getAvailableBillingYears,
  getDefaultBillingYear,
  isObligationSelectable,
} from "@/utils/rent-month-selection";
import { ObligationMonthCard } from "./ObligationMonthCard";

interface Props {
  obligations: RentObligationDto[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export function ObligationSelectionList({ obligations, selectedIds, onToggle }: Props) {
  const t = useTranslations("renter.payments.payRentLive");
  const baseId = useId();
  const tabRefs = useRef<Map<number, HTMLButtonElement | null>>(new Map());
  const years = getAvailableBillingYears(obligations);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const activeYear =
    selectedYear !== null && years.includes(selectedYear)
      ? selectedYear
      : getDefaultBillingYear(obligations);
  const selectedSet = new Set(selectedIds);
  const yearObligations =
    activeYear !== null ? filterObligationsByYear(obligations, activeYear) : [];

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = -1;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % years.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + years.length) % years.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = years.length - 1;
    if (nextIndex === -1) return;
    event.preventDefault();
    const nextYear = years[nextIndex]!;
    setSelectedYear(nextYear);
    tabRefs.current.get(nextYear)?.focus();
  };

  if (obligations.length === 0) {
    return (
      <div className="border border-line bg-white p-5 text-sm text-body">
        {t("noObligations")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {years.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={t("selectYearLabel")}>
          <span className="mr-1 text-sm font-semibold text-ink">{t("selectYearLabel")}</span>
          {years.map((year, index) => {
            const unpaidCount = obligations.filter(
              (ob) => ob.billingYear === year && isObligationSelectable(ob),
            ).length;
            const isActive = year === activeYear;
            return (
              <Button
                key={year}
                ref={(el) => { tabRefs.current.set(year, el); }}
                id={`${baseId}-tab-${year}`}
                type="button"
                role="tab"
                size="sm"
                tabIndex={isActive ? 0 : -1}
                aria-selected={isActive}
                aria-controls={`${baseId}-panel`}
                variant={isActive ? "default" : "outline"}
                onClick={() => setSelectedYear(year)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className="gap-1.5 rounded-none text-sm focus-visible:ring-2 focus-visible:ring-brand-blue"
              >
                <span>{year}</span>
                {unpaidCount > 0 ? (
                  <span className={cn("text-[13px]", isActive ? "text-white/80" : "text-faint")}>
                    ({unpaidCount})
                  </span>
                ) : null}
              </Button>
            );
          })}
        </div>
      ) : null}

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={activeYear !== null ? `${baseId}-tab-${activeYear}` : undefined}
        className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {yearObligations.map((ob) => (
          <ObligationMonthCard
            key={ob.id}
            obligation={ob}
            checked={selectedSet.has(ob.id)}
            onToggle={onToggle}
          />
        ))}
      </div>
    </div>
  );
}
