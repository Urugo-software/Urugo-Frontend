import { useTranslations } from "next-intl";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { OnboardingTermsDraft } from "@/utils/tenancy-onboarding";

interface MoveInPeriodChargeFieldProps {
  terms: OnboardingTermsDraft;
  onChange: (patch: Partial<OnboardingTermsDraft>) => void;
}

export function MoveInPeriodChargeField({
  terms,
  onChange,
}: MoveInPeriodChargeFieldProps) {
  const t = useTranslations("landlord.renters.onboarding.terms");
  const hasGap =
    Boolean(terms.firstPaymentDate) &&
    Boolean(terms.startDate) &&
    terms.firstPaymentDate > terms.startDate;

  if (!hasGap) return null;

  return (
    <div className="space-y-4 border border-line bg-white p-5">
      <div className="space-y-2">
        <p className="text-sm font-semibold text-ink">{t("moveInChargeQuestion")}</p>
        <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label={t("moveInChargeQuestion")}>
          <button
            type="button"
            role="radio"
            aria-checked={terms.chargeMoveInPeriod === "yes"}
            onClick={() => onChange({ chargeMoveInPeriod: "yes" })}
            className={`h-9 cursor-pointer border px-4 text-xs font-semibold transition-colors ${
              terms.chargeMoveInPeriod === "yes"
                ? "border-brand bg-brand text-white"
                : "border-line bg-white text-ink hover:border-brand/60"
            }`}
          >
            {t("moveInChargeYes")}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={terms.chargeMoveInPeriod === "no"}
            onClick={() => onChange({ chargeMoveInPeriod: "no", moveInPeriodAmount: "" })}
            className={`h-9 cursor-pointer border px-4 text-xs font-semibold transition-colors ${
              terms.chargeMoveInPeriod === "no"
                ? "border-brand bg-brand text-white"
                : "border-line bg-white text-ink hover:border-brand/60"
            }`}
          >
            {t("moveInChargeNo")}
          </button>
        </div>
      </div>

      {terms.chargeMoveInPeriod === "yes" && (
        <Field className="max-w-xs">
          <FieldLabel htmlFor="onb-move-in-amount" className="text-xs font-semibold uppercase tracking-wider text-faint">
            {t("moveInAmountLabel")}
          </FieldLabel>
          <Input
            id="onb-move-in-amount"
            type="number"
            min={1}
            step={1}
            placeholder={t("moveInAmountPlaceholder")}
            value={terms.moveInPeriodAmount}
            onChange={(e) => onChange({ moveInPeriodAmount: e.target.value })}
            className="h-10 rounded-none border-line bg-white"
          />
        </Field>
      )}
    </div>
  );
}
