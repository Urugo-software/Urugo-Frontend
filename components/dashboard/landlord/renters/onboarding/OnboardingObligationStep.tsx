import { ArrowLeft, ArrowRight, CheckCircle2, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import type { LandlordRenterView } from "@/types/landlord-renter";
import { RenterObligationBanner } from "../RenterObligationBanner";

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

  if (isLoading) {
    return <SectionLoading message={t("loading")} />;
  }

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
        <h2 className="text-lg font-bold text-ink">{t("title")}</h2>
        <p className="text-sm text-body">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 border border-line bg-surface/40 p-4 text-xs sm:grid-cols-3">
        <div>
          <span className="block font-semibold uppercase text-faint">{t("renterName")}</span>
          <p className="mt-1 font-bold text-ink">{renter.name}</p>
        </div>
        <div>
          <span className="block font-semibold uppercase text-faint">{t("renterPhone")}</span>
          <p className="mt-1 font-semibold text-ink">{renter.phone}</p>
        </div>
        <div>
          <span className="block font-semibold uppercase text-faint">{t("renterEmail")}</span>
          <p className="mt-1 font-semibold text-ink">{renter.emailVerified ? t("verifiedYes") : t("verifiedNo")}</p>
        </div>
      </div>

      {hasActiveReports ? (
        <div className="space-y-3">
          <RenterObligationBanner obligationStatus={renter.obligationStatus} />
          <div className="flex items-start gap-2.5 border border-line bg-surface/50 p-4 text-xs leading-relaxed text-body">
            <ShieldAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-700" />
            <p>{t("backendEnforcementNote")}</p>
          </div>
        </div>
      ) : (
        <div className="flex items-start gap-3 border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-950">
          <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-emerald-700" />
          <div>
            <p className="font-bold">{t("clearTitle")}</p>
            <p className="mt-0.5 leading-relaxed">{t("clearDesc")}</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <Button type="button" variant="outline" onClick={onBack} className="h-9 gap-1.5 rounded-none text-xs">
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          <span>{t("back")}</span>
        </Button>

        <div className="flex flex-wrap gap-2">
          {hasActiveReports && (
            <Button type="button" variant="outline" onClick={onDecline} className="h-9 rounded-none border-rose-300 text-xs font-semibold text-rose-800 hover:bg-rose-50">
              {t("declineBtn")}
            </Button>
          )}
          <Button type="button" onClick={onProceed} className="h-9 gap-1.5 rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black">
            <span>{hasActiveReports ? t("proceedAnywayBtn") : t("continueBtn")}</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
