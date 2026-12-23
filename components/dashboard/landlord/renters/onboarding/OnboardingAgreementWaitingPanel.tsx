import Link from "next/link";
import { CheckCircle2, Clock, Edit3, RefreshCw, Send, AlertTriangle, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { LeaseAgreementDto } from "@/lib/api/lease-agreements.api";
import { Button } from "@/components/ui/button";
import { isAgreementConfirmedByBoth } from "@/utils/tenancy-onboarding";

interface Props {
  agreement: LeaseAgreementDto;
  isRefreshing: boolean;
  isResending: boolean;
  error: string | null;
  onRefresh: () => void;
  onResend: () => void;
  onContinueToConfirm: () => void;
}

export function OnboardingAgreementWaitingPanel({
  agreement, isRefreshing, isResending, error, onRefresh, onResend, onContinueToConfirm,
}: Props) {
  const t = useTranslations("landlord.renters.onboarding.agreementWaiting");
  const bothConfirmed = isAgreementConfirmedByBoth(agreement);
  const confs = agreement.confirmations ?? [];
  const hasParty = (party: "LANDLORD" | "RENTER") =>
    Boolean(agreement.currentVersionId && confs.some((c) => c.party === party && c.versionId === agreement.currentVersionId));
  const landlordConfirmed = hasParty("LANDLORD");
  const renterConfirmed = hasParty("RENTER");
  const isChangesRequested = agreement.status === "CHANGES_REQUESTED";
  const isSent = agreement.status === "SENT_FOR_REVIEW";

  return (
    <div className="space-y-5 border border-line bg-surface/40 p-5 text-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-faint">
            {agreement.referenceNumber}
          </p>
          <h3 className="text-base font-bold text-ink">
            {bothConfirmed
              ? t("titleConfirmed")
              : isChangesRequested
                ? t("titleChangesRequested")
                : t("titleWaiting")}
          </h3>
          <p className="text-sm text-body">
            {bothConfirmed
              ? t("subtitleConfirmed")
              : isChangesRequested
                ? t("subtitleChangesRequested")
                : t("subtitleWaiting")}
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" disabled={isRefreshing} onClick={onRefresh} className="h-9 cursor-pointer gap-1.5 rounded-none border-line bg-white px-3 text-xs font-semibold text-ink">
          <RefreshCw aria-hidden="true" className={`size-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
          <span>{t("refreshBtn")}</span>
        </Button>
      </div>

      {isChangesRequested && agreement.renterReviewNote && (
        <div className="border border-amber-300 bg-amber-50 p-3.5 text-amber-950">
          <p className="font-semibold">{t("changeRequestLabel")}</p>
          <p className="mt-1 whitespace-pre-wrap text-sm">{agreement.renterReviewNote}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-2.5 border border-line bg-white p-3.5">
          {landlordConfirmed ? <CheckCircle2 className="size-4 shrink-0 text-emerald-600" /> : <Clock className="size-4 shrink-0 text-amber-600" />}
          <span className="font-semibold text-ink">
            {landlordConfirmed ? t("landlordConfirmed") : t("landlordPending")}
          </span>
        </div>
        <div className="flex items-center gap-2.5 border border-line bg-white p-3.5">
          {renterConfirmed ? <CheckCircle2 className="size-4 shrink-0 text-emerald-600" /> : <Clock className="size-4 shrink-0 text-amber-600" />}
          <span className="font-semibold text-ink">
            {renterConfirmed ? t("renterConfirmed") : t("renterPending")}
          </span>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 border border-rose-200 bg-rose-50 p-3 text-rose-900">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <Link href="/landlord" className="text-xs font-semibold text-body underline hover:text-ink">
          {t("returnToDashboard")}
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          {isSent && (
            <Button type="button" variant="outline" disabled={isResending} onClick={onResend} className="h-9 cursor-pointer gap-1.5 rounded-none border-line bg-white px-4 text-xs font-semibold text-ink">
              <Send className="size-3.5" />
              <span>{isResending ? t("resendingBtn") : t("resendBtn")}</span>
            </Button>
          )}
          {(isChangesRequested || agreement.status === "DRAFT") && (
            <Link href={`/landlord/agreements/${encodeURIComponent(agreement.id)}/edit`} className="inline-flex h-9 items-center gap-1.5 border border-ink bg-white px-4 text-xs font-semibold text-ink hover:bg-surface">
              <Edit3 className="size-3.5" />
              <span>{t("editAgreementBtn")}</span>
            </Link>
          )}
          <Button type="button" disabled={!bothConfirmed} onClick={onContinueToConfirm} className="h-9 cursor-pointer gap-1.5 rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-50">
            <span>{t("continueToConfirmBtn")}</span>
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
