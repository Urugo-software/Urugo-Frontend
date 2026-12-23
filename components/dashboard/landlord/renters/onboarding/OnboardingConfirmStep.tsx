import { AlertTriangle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { AgreementLanguage } from "@/types/agreement.types";
import type { LandlordRenterView } from "@/types/landlord-renter";
import {
  computeEndDateFromDuration,
  type OnboardingPropertyItem,
  type OnboardingTermsDraft,
} from "@/utils/tenancy-onboarding";
import { OnboardingNavActions } from "./OnboardingNavActions";

interface OnboardingConfirmStepProps {
  renter: LandlordRenterView;
  property: OnboardingPropertyItem;
  unit: PropertyUnitDto | null;
  terms: OnboardingTermsDraft;
  agreementLanguage: AgreementLanguage;
  isAgreementReady: boolean;
  isCheckingAgreement: boolean;
  submitError: string | null;
  isSubmitting: boolean;
  onBack: () => void;
  onSubmit: () => void;
}

export function OnboardingConfirmStep({
  renter, property, unit, terms, agreementLanguage, isAgreementReady, isCheckingAgreement, submitError, isSubmitting, onBack, onSubmit,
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
        <h2 className="text-lg font-bold tracking-tight text-ink sm:text-xl">{t("title")}</h2>
        <p className="text-sm text-body">{t("subtitle")}</p>
      </div>

      <dl className="grid grid-cols-1 gap-5 border border-line bg-surface/40 p-6 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <dt className="font-semibold uppercase tracking-wider text-faint">{t("renterLabel")}</dt>
          <dd className="mt-1 text-sm font-bold text-ink">{renter.name}</dd>
          <dd className="font-mono text-body">{renter.phone}</dd>
        </div>
        <div>
          <dt className="font-semibold uppercase tracking-wider text-faint">{t("propertyLabel")}</dt>
          <dd className="mt-1 text-sm font-bold text-ink">
            {property.name}{unit?.displayName ? ` — ${unit.displayName}` : ""}
          </dd>
        </div>
        <div>
          <dt className="font-semibold uppercase tracking-wider text-faint">{t("rentLabel")}</dt>
          <dd className="mt-1 font-ibm text-base font-bold text-ink">{formatRwfLocalized(rent, locale)}</dd>
        </div>
        <div>
          <dt className="font-semibold uppercase tracking-wider text-faint">{t("depositLabel")}</dt>
          <dd className="mt-1 text-sm font-semibold text-ink">
            {deposit > 0 ? formatRwfLocalized(deposit, locale) : t("noDeposit")}
          </dd>
        </div>
        <div>
          <dt className="font-semibold uppercase tracking-wider text-faint">{t("scheduleLabel")}</dt>
          <dd className="mt-1 text-sm font-semibold text-ink">
            {tFreq(terms.paymentFrequency)}
            {terms.paymentDueDay.trim() ? ` · ${t("dueDayValue", { day: terms.paymentDueDay })}` : ""}
          </dd>
        </div>
        <div>
          <dt className="font-semibold uppercase tracking-wider text-faint">{t("termLabel")}</dt>
          <dd className="mt-1 text-sm font-semibold text-ink">
            {formatDateLocalized(terms.startDate, locale)} &rarr;{" "}
            {endDate ? formatDateLocalized(endDate, locale) : t("openEnded")}
          </dd>
        </div>
        <div>
          <dt className="font-semibold uppercase tracking-wider text-faint">{t("agreementLangLabel")}</dt>
          <dd className="mt-1 text-sm font-semibold text-ink">{agreementLanguage === "rw" ? "Kinyarwanda" : "English"}</dd>
        </div>
      </dl>

      {!isAgreementReady && !isCheckingAgreement && (
        <div role="alert" className="flex items-start gap-2.5 border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>{t("agreementRequired")}</p>
        </div>
      )}

      {submitError && (
        <div role="alert" className="flex items-start gap-2.5 border border-rose-200 bg-rose-50 p-4 text-xs text-rose-900">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>{submitError}</p>
        </div>
      )}

      <OnboardingNavActions
        backLabel={t("back")}
        onBack={onBack}
        primaryLabel={isSubmitting ? t("submitting") : t("confirmBtn")}
        onPrimary={onSubmit}
        primaryDisabled={!isAgreementReady || isCheckingAgreement}
        isSubmitting={isSubmitting}
        isFinalConfirm
      />
    </div>
  );
}
