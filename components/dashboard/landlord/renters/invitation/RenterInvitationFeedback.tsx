import Link from "next/link";
import { AlertTriangle, CheckCircle2, Info, RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type {
  LandlordManualRenterResult,
  LandlordRenterInvitationResult,
} from "@/mappers/registration.mapper";
import {
  LANDLORD_RENTER_REGISTRATION_ERROR_KEYS,
  type LandlordRenterInvitationError,
} from "@/utils/renter-invitation";

export type RenterRegistrationOutcome =
  | { method: "invitation"; data: LandlordRenterInvitationResult }
  | { method: "manual"; data: LandlordManualRenterResult };

interface RenterInvitationFeedbackProps {
  result: RenterRegistrationOutcome | null;
  error: LandlordRenterInvitationError | null;
  onReset: () => void;
  onContinueToTenancy?: (renterId: string) => void;
}

export function RenterInvitationFeedback({
  result,
  error,
  onReset,
  onContinueToTenancy,
}: RenterInvitationFeedbackProps) {
  const t = useTranslations("landlord.renters.invitation");

  if (result) {
    const isManual = result.method === "manual";
    const isReplay = result.data.replayed || result.data.outcome === "IDEMPOTENT_REPLAY";
    const prefix = isManual ? "manual.result" : "result";

    return (
      <div
        role="status"
        aria-live="polite"
        className={`space-y-4 border p-5 sm:p-6 ${
          isReplay
            ? "border-blue-200 bg-blue-50/50 text-blue-950"
            : "border-emerald-200 bg-emerald-50/50 text-emerald-950"
        }`}
      >
        <div className="flex items-start gap-3">
          {isReplay ? (
            <Info className="mt-0.5 size-5 shrink-0 text-blue-700" />
          ) : (
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-700" />
          )}
          <div className="space-y-1.5">
            <span className="inline-block bg-white/90 px-2 py-0.5 font-mono text-[11.5px] font-semibold uppercase tracking-wider">
              {t(`${prefix}.${isReplay ? "replayBadge" : "createdBadge"}`)}
            </span>
            <h4 className="text-sm font-bold">{t(`${prefix}.${isReplay ? "replayTitle" : "createdTitle"}`)}</h4>
            <p className="text-xs leading-relaxed">{t(`${prefix}.${isReplay ? "replayBody" : "createdBody"}`)}</p>
            <p className="font-mono text-xs">{t("result.referenceLabel", { requestId: result.data.requestId })}</p>
            <p className="text-xs text-body">{t(`${prefix}.noTenancyNote`)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-black/10 pt-4">
          <Button type="button" variant="outline" onClick={onReset} className="h-9 cursor-pointer rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface">
            <RotateCcw className="size-3.5" />
            <span>{t(`${prefix}.registerAnother`)}</span>
          </Button>
          {isManual && onContinueToTenancy && (
            <Button
              type="button"
              onClick={() => onContinueToTenancy(result.data.renterId)}
              className="h-9 cursor-pointer rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black"
            >
              {t("manual.result.continueToTenancy")}
            </Button>
          )}
          {isManual && (
            <Link href={`/landlord/renters/${encodeURIComponent(result.data.renterId)}`} className="inline-flex h-9 items-center border border-line bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-surface">
              {t("manual.result.viewProfile")}
            </Link>
          )}
          <Link href="/landlord/renters" className={`inline-flex h-9 items-center px-4 text-xs font-semibold transition-colors ${isManual ? "border border-line bg-white text-ink hover:bg-surface" : "bg-ink text-white hover:bg-black"}`}>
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
