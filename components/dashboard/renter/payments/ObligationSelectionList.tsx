"use client";

import { useTranslations } from "next-intl";
import type { RentObligationDto } from "@/lib/api/renter-payments.api";
import {
  getDueMoveInObligations,
  getDueRegularObligations,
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
  const moveInObligations = getDueMoveInObligations(obligations);
  const regularObligations = getDueRegularObligations(obligations);
  const selectedSet = new Set(selectedIds);
  const maxReached = selectedIds.length >= MAX_SELECTED_OBLIGATIONS;

  if (moveInObligations.length === 0 && regularObligations.length === 0) {
    return (
      <div className="border border-line bg-white p-6 text-center text-sm text-body">
        {t("allCaughtUp")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {moveInObligations.length > 0 ? (
        <section aria-label={t("moveInSectionTitle")} className="space-y-2">
          <h3 className="text-sm font-semibold text-ink">{t("moveInSectionTitle")}</h3>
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
