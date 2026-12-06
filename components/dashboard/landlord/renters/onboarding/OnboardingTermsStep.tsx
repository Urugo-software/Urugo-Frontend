import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { LeasePaymentFrequency } from "@/api/landlord-leases.api";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { OnboardingTermsDraft } from "@/utils/tenancy-onboarding";

interface OnboardingTermsStepProps {
  terms: OnboardingTermsDraft;
  error: string | null;
  onChange: (patch: Partial<OnboardingTermsDraft>) => void;
  onBack: () => void;
  onContinue: () => void;
}

const FREQUENCIES: LeasePaymentFrequency[] = [
  "MONTHLY",
  "QUARTERLY",
  "SEMI_ANNUALLY",
  "ANNUALLY",
];

export function OnboardingTermsStep({
  terms,
  error,
  onChange,
  onBack,
  onContinue,
}: OnboardingTermsStepProps) {
  const t = useTranslations("landlord.renters.onboarding.terms");

  return (
    <div className="space-y-6 text-xs">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-ink">{t("title")}</h2>
        <p className="text-sm text-body">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="onb-rent">{t("monthlyRentLabel")}</FieldLabel>
          <Input id="onb-rent" type="number" min={1} value={terms.monthlyRent} onChange={(e) => onChange({ monthlyRent: e.target.value })} className="h-10 rounded-none border-line" />
        </Field>
        <Field>
          <FieldLabel htmlFor="onb-deposit">{t("depositLabel")}</FieldLabel>
          <Input id="onb-deposit" type="number" min={0} placeholder={t("depositPlaceholder")} value={terms.securityDeposit} onChange={(e) => onChange({ securityDeposit: e.target.value })} className="h-10 rounded-none border-line" />
        </Field>
        <Field>
          <FieldLabel htmlFor="onb-frequency">{t("frequencyLabel")}</FieldLabel>
          <select id="onb-frequency" value={terms.paymentFrequency} onChange={(e) => onChange({ paymentFrequency: e.target.value as LeasePaymentFrequency })} className="h-10 w-full border border-line bg-white px-3 text-xs text-ink">
            {FREQUENCIES.map((freq) => (
              <option key={freq} value={freq}>{t(`frequencies.${freq}`)}</option>
            ))}
          </select>
        </Field>
        <Field>
          <FieldLabel htmlFor="onb-due-day">{t("dueDayLabel")}</FieldLabel>
          <Input id="onb-due-day" type="number" min={1} max={31} placeholder="1–31" value={terms.paymentDueDay} onChange={(e) => onChange({ paymentDueDay: e.target.value })} className="h-10 rounded-none border-line" />
        </Field>
        <Field>
          <FieldLabel htmlFor="onb-start">{t("startDateLabel")}</FieldLabel>
          <Input id="onb-start" type="date" value={terms.startDate} onChange={(e) => onChange({ startDate: e.target.value })} className="h-10 rounded-none border-line" />
        </Field>
        <Field>
          <FieldLabel htmlFor="onb-duration">{t("durationLabel")}</FieldLabel>
          <Input id="onb-duration" type="number" min={1} max={120} placeholder={t("durationPlaceholder")} value={terms.durationMonths} onChange={(e) => onChange({ durationMonths: e.target.value })} className="h-10 rounded-none border-line" />
        </Field>
      </div>

      <div className="flex flex-wrap gap-6 border border-line bg-surface/40 p-4">
        <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-ink">
          <input type="checkbox" checked={terms.includesWater} onChange={(e) => onChange({ includesWater: e.target.checked })} />
          <span>{t("includesWater")}</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 font-medium text-ink">
          <input type="checkbox" checked={terms.includesElectricity} onChange={(e) => onChange({ includesElectricity: e.target.checked })} />
          <span>{t("includesElectricity")}</span>
        </label>
      </div>

      <Field>
        <FieldLabel htmlFor="onb-notes">{t("notesLabel")}</FieldLabel>
        <textarea id="onb-notes" rows={3} value={terms.notes} onChange={(e) => onChange({ notes: e.target.value })} placeholder={t("notesPlaceholder")} className="w-full border border-line bg-white p-3 text-xs text-ink" />
      </Field>

      {error && <FieldError>{error}</FieldError>}

      <div className="flex items-center justify-between border-t border-line pt-5">
        <Button type="button" variant="outline" onClick={onBack} className="h-9 gap-1.5 rounded-none text-xs">
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          <span>{t("back")}</span>
        </Button>
        <Button type="button" onClick={onContinue} className="h-9 gap-1.5 rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black">
          <span>{t("continueBtn")}</span>
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
