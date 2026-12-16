"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import type { LandlordPlan } from "@/types/auth";

const PLANS: readonly LandlordPlan[] = ["LISTING_ONLY", "MANAGED_PLAN"];

interface LandlordPlanSelectorProps {
  selectedPlan: LandlordPlan;
  onSelectPlan: (plan: LandlordPlan) => void;
  disabled?: boolean;
  shape?: "rounded" | "square";
}

export function LandlordPlanSelector({
  selectedPlan,
  onSelectPlan,
  disabled = false,
  shape = "rounded",
}: LandlordPlanSelectorProps) {
  const t = useTranslations("auth.signUp.plan");
  const radiusClass = shape === "square" ? "rounded-none" : "rounded-xl";

  return (
    <div
      role="radiogroup"
      aria-label={t("label")}
      className="grid gap-3 sm:grid-cols-2"
    >
      {PLANS.map((plan) => {
        const selected = selectedPlan === plan;
        return (
          <button
            key={plan}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onSelectPlan(plan)}
            className={`flex min-h-28 cursor-pointer flex-col items-start gap-2 ${radiusClass} border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:cursor-not-allowed disabled:opacity-60 ${
              selected
                ? "border-brand bg-brand-tint/40"
                : "border-line bg-white hover:bg-surface/60"
            }`}
          >
            <span className="flex w-full items-center justify-between gap-2 text-sm font-semibold text-ink">
              {t(`options.${plan}.title`)}
              {selected && <Check aria-hidden="true" className="size-4 text-brand" />}
            </span>
            <span className="text-xs leading-relaxed text-body">
              {t(`options.${plan}.description`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
