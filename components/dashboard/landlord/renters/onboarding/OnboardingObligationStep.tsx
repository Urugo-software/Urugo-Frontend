import { CheckCircle2, MailCheck, Phone, ShieldAlert, User } from "lucide-react";
import { useTranslations } from "next-intl";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import type { LandlordRenterView } from "@/types/landlord-renter";
import { RenterObligationBanner } from "../RenterObligationBanner";
import { OnboardingNavActions } from "./OnboardingNavActions";

interface OnboardingObligationStepProps {
  renter?: LandlordRenterView;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onBack: () => void;
  onDecline: () => void;
  onProceed: () => void;
}

export function OnboardingObligationStep({
  renter,
  isLoading,
  isError,
  onRetry,
  onBack,
  onDecline,
  onProceed,
}: OnboardingObligationStepProps) {
  const t = useTranslations("landlord.renters.onboarding.obligationStep");

  if (isLoading) return <SectionLoading message={t("loading")} />;

  if (isError || !renter) {
    return (
      <div role="alert" className="space-y-3 border border-rose-200 bg-rose-50 p-5 text-xs text-rose-800">
        <p>{t("loadError")}</p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onBack} className="rounded-none text-xs">{t("back")}</Button>
          <Button type="button" variant="outline" onClick={onRetry} className="rounded-none text-xs">{t("retry")}</Button>
        </div>
      </div>
    );
  }

  const hasActiveReports = renter.obligationStatus.activeReportCount > 0;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-bold tracking-tight text-ink sm:text-xl">{t("title")}</h2>
        <p className="text-sm text-body">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 border border-line bg-surface/40 p-5 text-xs sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <User aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-faint" />
          <div>
            <span className="block font-semibold uppercase tracking-wider text-faint">{t("renterName")}</span>
            <p className="mt-1 text-sm font-bold text-ink">{renter.name}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-faint" />
          <div>
            <span className="block font-semibold uppercase tracking-wider text-faint">{t("renterPhone")}</span>
            <p className="mt-1 font-mono text-sm font-semibold text-ink">{renter.phone}</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <MailCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-faint" />
          <div>
            <span className="block font-semibold uppercase tracking-wider text-faint">{t("renterEmail")}</span>
            <p className="mt-1 text-sm font-semibold text-ink">{renter.emailVerified ? t("verifiedYes") : t("verifiedNo")}</p>
          </div>
        </div>
      </div>

      {hasActiveReports ? (
        <div className="space-y-4">
          <RenterObligationBanner obligationStatus={renter.obligationStatus} />
          <div role="alert" className="flex items-start gap-3 border border-rose-200 bg-rose-50/80 px-5 py-4 text-xs text-rose-900">
            <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-rose-700" />
            <div className="space-y-1">
              <p className="font-semibold text-rose-950">{t("restrictionBlockedTitle")}</p>
              <p className="leading-relaxed">{t("backendEnforcementNote")}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 border border-emerald-200 bg-emerald-50/60 px-5 py-4 text-xs text-emerald-950">
          <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-emerald-700" />
          <p className="font-semibold">{t("clearTitle")}</p>
        </div>
      )}

      <OnboardingNavActions
        backLabel={t("back")}
        onBack={onBack}
        secondaryLabel={hasActiveReports ? t("declineBtn") : undefined}
        onSecondary={hasActiveReports ? onDecline : undefined}
        primaryLabel={hasActiveReports ? undefined : t("continueBtn")}
        onPrimary={hasActiveReports ? undefined : onProceed}
      />
    </div>
  );
}
