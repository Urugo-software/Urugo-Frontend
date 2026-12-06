import { AlertTriangle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { AgreementLanguage } from "@/types/agreement.types";
import type { LandlordRenterDetail } from "@/types/landlord-renter";
import {
  computeEndDateFromDuration,
  type OnboardingPropertyItem,
  type OnboardingTermsDraft,
} from "@/utils/tenancy-onboarding";

interface OnboardingConfirmStepProps {
  renter: LandlordRenterDetail;
  property: OnboardingPropertyItem;
  unit: PropertyUnitDto | null;
  terms: OnboardingTermsDraft;
  agreementLanguage: AgreementLanguage;
  submitError: string | null;
  isSubmitting: boolean;
  onBack: () => void;
  onSubmit: () => void;
}

export function OnboardingConfirmStep({
  renter,
  property,
  unit,
  terms,
  agreementLanguage,
  submitError,
  isSubmitting,
  onBack,
  onSubmit,
}: OnboardingConfirmStepProps) {
  const t = useTranslations("landlord.renters.onboarding.confirm");
  const tFreq = useTranslations("landlord.renters.onboarding.terms.frequencies");
  const locale = useLocale() as AppLocale;
  const rent = Number(terms.monthlyRent) || 0;
  const deposit = terms.securityDeposit.trim() ? Number(terms.securityDeposit) || 0 : 0;
  const endDate = computeEndDateFromDuration(terms.startDate, terms.durationMonths);

  return (
    <div className="space-y-6 text-xs">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-ink">{t("title")}</h2>
        <p className="text-sm text-body">{t("subtitle")}</p>
      </div>

      <dl className="grid grid-cols-1 gap-4 border border-line bg-surface/40 p-5 sm:grid-cols-2">
        <div>
          <dt className="font-semibold uppercase text-faint">{t("renterLabel")}</dt>
          <dd className="mt-1 font-bold text-ink">{renter.name} ({renter.phone})</dd>
        </div>
        <div>
          <dt className="font-semibold uppercase text-faint">{t("propertyLabel")}</dt>
          <dd className="mt-1 font-bold text-ink">
            {property.name}{unit?.displayName ? ` — ${unit.displayName}` : ""}
          </dd>
        </div>
        <div>
          <dt className="font-semibold uppercase text-faint">{t("rentLabel")}</dt>
          <dd className="mt-1 font-ibm text-sm font-bold text-ink">{formatRwfLocalized(rent, locale)}</dd>
        </div>
        <div>
          <dt className="font-semibold uppercase text-faint">{t("depositLabel")}</dt>
          <dd className="mt-1 font-semibold text-ink">
            {deposit > 0 ? formatRwfLocalized(deposit, locale) : t("noDeposit")}
          </dd>
        </div>
        <div>
          <dt className="font-semibold uppercase text-faint">{t("scheduleLabel")}</dt>
          <dd className="mt-1 font-semibold text-ink">
            {tFreq(terms.paymentFrequency)}
            {terms.paymentDueDay.trim() ? ` · ${t("dueDayValue", { day: terms.paymentDueDay })}` : ""}
          </dd>
        </div>
        <div>
          <dt className="font-semibold uppercase text-faint">{t("termLabel")}</dt>
          <dd className="mt-1 font-semibold text-ink">
            {formatDateLocalized(terms.startDate, locale)} &rarr;{" "}
            {endDate ? formatDateLocalized(endDate, locale) : t("openEnded")}
          </dd>
        </div>
        <div>
          <dt className="font-semibold uppercase text-faint">{t("agreementLangLabel")}</dt>
          <dd className="mt-1 font-semibold text-ink">{agreementLanguage === "rw" ? "Kinyarwanda" : "English"}</dd>
        </div>
      </dl>

      {submitError && (
        <div role="alert" className="flex items-start gap-2.5 border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>{submitError}</p>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-line pt-5">
        <Button type="button" variant="outline" disabled={isSubmitting} onClick={onBack} className="h-9 gap-1.5 rounded-none text-xs">
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          <span>{t("back")}</span>
        </Button>
        <Button type="button" disabled={isSubmitting} onClick={onSubmit} className="h-10 gap-2 rounded-none bg-ink px-5 text-xs font-semibold text-white hover:bg-black disabled:opacity-60">
          <CheckCircle2 aria-hidden="true" className="size-4" />
          <span>{isSubmitting ? t("submitting") : t("confirmBtn")}</span>
        </Button>
      </div>
    </div>
  );
}
