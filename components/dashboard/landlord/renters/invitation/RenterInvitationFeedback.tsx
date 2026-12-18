import { AlertTriangle, CheckCircle2, Clock, Info, MailCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RegistrationRequestStatusResponse } from "@/api/registration.api";
import type {
  LandlordManualRenterResult,
  LandlordRenterInvitationResult,
} from "@/mappers/registration.mapper";
import {
  LANDLORD_RENTER_REGISTRATION_ERROR_KEYS,
  isLandlordInvitationConflictError,
  resolveInvitationFeedbackDisplayState,
  type LandlordRenterInvitationError,
} from "@/utils/renter-invitation";
import { RenterInvitationActionBar } from "./RenterInvitationActionBar";

export type RenterRegistrationOutcome =
  | { method: "invitation"; data: LandlordRenterInvitationResult }
  | { method: "existing"; data: LandlordRenterInvitationResult }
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
    const manualActiveRenterId =
      result.method === "manual" && result.data.associationStatus === "ACTIVE"
        ? result.data.renterId
        : undefined;
    const isManualActive = Boolean(manualActiveRenterId);
    const displayState = resolveInvitationFeedbackDisplayState(
      {
        method: result.method,
        replayed: result.data.replayed,
        outcome: result.data.outcome,
        associationStatus: isManual ? result.data.associationStatus : undefined,
      },
      liveStatus,
    );
    const isAccepted = displayState === "invitationAccepted";
    const isClosed = displayState === "invitationClosed";
    const isReplay =
      displayState === "invitationReplayed" ||
      displayState === "manualReplayed" ||
      displayState === "manualPendingConsentReplayed";
    const continueRenterId = manualActiveRenterId ?? (isAccepted ? liveStatus?.renterId : undefined);
    const Icon = isAccepted || isManualActive ? CheckCircle2 : displayState === "invitationSent" ? MailCheck : isReplay ? Info : Clock;
    const toneClass = isClosed
      ? "border-amber-200 bg-amber-50/60 text-amber-950"
      : isAccepted || isManualActive || displayState === "invitationSent"
        ? "border-emerald-200 bg-emerald-50/50 text-emerald-950"
        : "border-blue-200 bg-blue-50/50 text-blue-950";

    return (
      <div role="status" aria-live="polite" className={`space-y-4 border p-5 sm:p-6 ${toneClass}`}>
        <div className="flex items-start gap-3">
          <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold">{t(`states.${displayState}.title`)}</h4>
            <p className="text-xs leading-relaxed">{t(`states.${displayState}.description`)}</p>
          </div>
        </div>
        <RenterInvitationActionBar
          requestId={result.data.requestId}
          renterId={manualActiveRenterId}
          continueRenterId={continueRenterId}
          isManualActive={isManualActive}
          isAccepted={isAccepted}
          isClosed={isClosed}
          isCancelling={isCancelling}
          onReset={onReset}
          onContinueToTenancy={onContinueToTenancy}
          onCancelInvitation={onCancelInvitation}
        />
      </div>
    );
  }

  if (!error) return null;

  const isConflict = isLandlordInvitationConflictError(error.code);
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
