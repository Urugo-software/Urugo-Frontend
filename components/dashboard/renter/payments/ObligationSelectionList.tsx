"use client";

import { useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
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
      <Card className="rounded-none border-line bg-white py-0 shadow-2xs">
        <CardContent className="px-5 py-8 text-center text-sm text-body">
          {t("allCaughtUp")}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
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
