import Link from "next/link";
import { AlertTriangle, CheckCircle2, Clock, Info, MailCheck, RotateCcw, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RegistrationRequestStatusResponse } from "@/api/registration.api";
import { Button } from "@/components/ui/button";
import type {
  LandlordManualRenterResult,
  LandlordRenterInvitationResult,
} from "@/mappers/registration.mapper";
import {
  LANDLORD_RENTER_REGISTRATION_ERROR_KEYS,
  resolveInvitationFeedbackDisplayState,
  type LandlordRenterInvitationError,
} from "@/utils/renter-invitation";

export type RenterRegistrationOutcome =
  | { method: "invitation"; data: LandlordRenterInvitationResult }
  | { method: "manual"; data: LandlordManualRenterResult };

interface RenterInvitationFeedbackProps {
  result: RenterRegistrationOutcome | null;
  liveStatus?: RegistrationRequestStatusResponse["data"];
  error: LandlordRenterInvitationError | null;
  onReset: () => void;
  onContinueToTenancy?: (renterId: string) => void;
  onCancelInvitation?: (requestId: string) => void;
  isCancelling?: boolean;
}

export function RenterInvitationFeedback({
  result,
  liveStatus,
  error,
  onReset,
  onContinueToTenancy,
  onCancelInvitation,
  isCancelling = false,
}: RenterInvitationFeedbackProps) {
  const t = useTranslations("landlord.renters.invitation");

  if (result) {
    const isManual = result.method === "manual";
    const displayState = resolveInvitationFeedbackDisplayState(
      { method: result.method, replayed: result.data.replayed, outcome: result.data.outcome },
      liveStatus,
    );
    const isAccepted = displayState === "invitationAccepted";
    const isClosed = displayState === "invitationClosed";
    const isReplay = displayState === "invitationReplayed" || displayState === "manualReplayed";
    const continueRenterId = isManual ? result.data.renterId : isAccepted ? liveStatus?.renterId : undefined;
    const prefix = isManual ? "manual.result" : "result";
    const Icon = isAccepted || isManual ? CheckCircle2 : displayState === "invitationSent" ? MailCheck : isReplay ? Info : Clock;

    return (
      <div
        role="status"
        aria-live="polite"
        className={`space-y-4 border p-5 sm:p-6 ${
          isClosed
            ? "border-amber-200 bg-amber-50/60 text-amber-950"
            : isAccepted || isManual || displayState === "invitationSent"
              ? "border-emerald-200 bg-emerald-50/50 text-emerald-950"
              : "border-blue-200 bg-blue-50/50 text-blue-950"
        }`}
      >
        <div className="flex items-start gap-3">
          <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold">{t(`states.${displayState}.title`)}</h4>
            <p className="text-xs leading-relaxed">{t(`states.${displayState}.description`)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-black/10 pt-4">
          {continueRenterId && onContinueToTenancy && (
            <Button type="button" onClick={() => onContinueToTenancy(continueRenterId)} className="h-9 cursor-pointer rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black">
              {t("manual.result.continueToTenancy")}
            </Button>
          )}
          <Button type="button" variant="outline" onClick={onReset} className="h-9 cursor-pointer rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface">
            <RotateCcw className="size-3.5" />
            <span>{t(`${prefix}.registerAnother`)}</span>
          </Button>
          {!isManual && !isAccepted && !isClosed && onCancelInvitation && (
            <Button type="button" variant="outline" disabled={isCancelling} onClick={() => onCancelInvitation(result.data.requestId)} className="h-9 cursor-pointer gap-1.5 rounded-none border-rose-300 bg-white px-4 text-xs font-semibold text-rose-800 hover:bg-rose-50 disabled:opacity-60">
              <XCircle className="size-3.5" />
              <span>{isCancelling ? t("result.cancelling") : t("result.cancelInvitation")}</span>
            </Button>
          )}
          {isManual && (
            <Link href={`/landlord/renters/${encodeURIComponent(result.data.renterId)}`} className="inline-flex h-9 items-center border border-line bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-surface">
              {t("manual.result.viewProfile")}
            </Link>
          )}
          <Link href="/landlord/renters" className={`inline-flex h-9 items-center px-4 text-xs font-semibold transition-colors ${continueRenterId ? "border border-line bg-white text-ink hover:bg-surface" : "bg-ink text-white hover:bg-black"}`}>
            {t("result.backToRenters")}
          </Link>
        </div>
      </div>
    );
  }

  if (!error) return null;

  const isConflict =
    error.code === "DUPLICATE_REQUEST" ||
    error.code === "IDENTITY_CONFLICT" ||
    error.code === "IDEMPOTENCY_KEY_REUSED";
  const errorText =
    error.code === "RATE_LIMITED"
      ? t("errors.rateLimited", { seconds: error.retryAfterSeconds ?? 60 })
      : t(LANDLORD_RENTER_REGISTRATION_ERROR_KEYS[error.code]);

  return (
    <div role="alert" className={`flex items-start gap-3 border p-4 text-xs leading-relaxed ${isConflict ? "border-amber-300 bg-amber-50/70 text-amber-950" : "border-rose-200 bg-rose-50 text-rose-900"}`}>
      <AlertTriangle className="mt-0.5 size-4 shrink-0" />
      <p>{errorText}</p>
    </div>
  );
}
