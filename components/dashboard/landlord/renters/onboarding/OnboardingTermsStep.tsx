import { useTranslations } from "next-intl";
import type { LeasePaymentFrequency } from "@/api/landlord-leases.api";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { OnboardingTermsDraft } from "@/utils/tenancy-onboarding";
import { MoveInPeriodChargeField } from "./MoveInPeriodChargeField";
import { OnboardingNavActions } from "./OnboardingNavActions";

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
        <h2 className="text-lg font-bold tracking-tight text-ink sm:text-xl">{t("title")}</h2>
        <p className="text-sm text-body">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 border border-line bg-surface/20 p-5 sm:grid-cols-2 lg:grid-cols-3">
        <Field>
          <FieldLabel htmlFor="onb-rent" className="text-[12px] font-semibold uppercase tracking-wider text-faint">{t("monthlyRentLabel")}</FieldLabel>
          <Input id="onb-rent" type="number" min={1} value={terms.monthlyRent} onChange={(e) => onChange({ monthlyRent: e.target.value })} className="h-10 rounded-none border-line bg-white" />
        </Field>
        <Field>
          <FieldLabel htmlFor="onb-deposit" className="text-[12px] font-semibold uppercase tracking-wider text-faint">{t("depositLabel")}</FieldLabel>
          <Input id="onb-deposit" type="number" min={0} placeholder={t("depositPlaceholder")} value={terms.securityDeposit} onChange={(e) => onChange({ securityDeposit: e.target.value })} className="h-10 rounded-none border-line bg-white" />
        </Field>
        <Field>
          <FieldLabel htmlFor="onb-frequency" className="text-[12px] font-semibold uppercase tracking-wider text-faint">{t("frequencyLabel")}</FieldLabel>
          <select id="onb-frequency" value={terms.paymentFrequency} onChange={(e) => onChange({ paymentFrequency: e.target.value as LeasePaymentFrequency })} className="h-10 w-full border border-line bg-white px-3 text-xs text-ink">
            {FREQUENCIES.map((freq) => (
              <option key={freq} value={freq}>{t(`frequencies.${freq}`)}</option>
            ))}
          </select>
        </Field>
        <Field>
          <FieldLabel htmlFor="onb-due-day" className="text-[12px] font-semibold uppercase tracking-wider text-faint">{t("dueDayLabel")}</FieldLabel>
          <Input id="onb-due-day" type="number" min={1} max={31} placeholder="1–31" value={terms.paymentDueDay} onChange={(e) => onChange({ paymentDueDay: e.target.value })} className="h-10 rounded-none border-line bg-white" />
        </Field>
        <Field>
          <FieldLabel htmlFor="onb-start" className="text-[12px] font-semibold uppercase tracking-wider text-faint">{t("startDateLabel")}</FieldLabel>
          <Input id="onb-start" type="date" value={terms.startDate} onChange={(e) => onChange({ startDate: e.target.value })} className="h-10 rounded-none border-line bg-white" />
        </Field>
        <Field>
          <FieldLabel htmlFor="onb-first-payment" className="text-[12px] font-semibold uppercase tracking-wider text-faint">{t("firstPaymentDateLabel")}</FieldLabel>
          <Input id="onb-first-payment" type="date" min={terms.startDate || undefined} value={terms.firstPaymentDate} onChange={(e) => onChange({ firstPaymentDate: e.target.value })} className="h-10 rounded-none border-line bg-white" />
        </Field>
        <Field>
          <FieldLabel htmlFor="onb-duration" className="text-[12px] font-semibold uppercase tracking-wider text-faint">{t("durationLabel")}</FieldLabel>
          <Input id="onb-duration" type="number" min={1} max={120} placeholder={t("durationPlaceholder")} value={terms.durationMonths} onChange={(e) => onChange({ durationMonths: e.target.value })} className="h-10 rounded-none border-line bg-white" />
        </Field>
      </div>

      <MoveInPeriodChargeField terms={terms} onChange={onChange} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex cursor-pointer items-center gap-3 border border-line bg-white px-4 py-3 font-medium text-ink transition-colors hover:border-ink/40">
          <input type="checkbox" checked={terms.includesWater} onChange={(e) => onChange({ includesWater: e.target.checked })} />
          <span>{t("includesWater")}</span>
        </label>
        <label className="flex cursor-pointer items-center gap-3 border border-line bg-white px-4 py-3 font-medium text-ink transition-colors hover:border-ink/40">
          <input type="checkbox" checked={terms.includesElectricity} onChange={(e) => onChange({ includesElectricity: e.target.checked })} />
          <span>{t("includesElectricity")}</span>
        </label>
      </div>

      <Field>
        <FieldLabel htmlFor="onb-notes" className="text-[12px] font-semibold uppercase tracking-wider text-faint">{t("notesLabel")}</FieldLabel>
        <textarea id="onb-notes" rows={3} value={terms.notes} onChange={(e) => onChange({ notes: e.target.value })} placeholder={t("notesPlaceholder")} className="w-full border border-line bg-white p-3 text-xs text-ink" />
      </Field>

      {error && <FieldError>{error}</FieldError>}

      <OnboardingNavActions
        backLabel={t("back")}
        onBack={onBack}
        primaryLabel={t("continueBtn")}
        onPrimary={onContinue}
      />
    </div>
  );
}
