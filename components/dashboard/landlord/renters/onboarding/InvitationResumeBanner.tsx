import { ArrowRight, CheckCircle2, Clock, MailCheck, RefreshCw, X, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RegistrationRequestStatusResponse } from "@/api/registration.api";
import { Button } from "@/components/ui/button";
import { resolveInvitationBannerDisplayState } from "@/utils/renter-invitation";

type RegistrationRequestStatusData = RegistrationRequestStatusResponse["data"];

interface InvitationResumeBannerProps {
  requestId: string;
  statusData?: RegistrationRequestStatusData;
  isFetching: boolean;
  isCancelling: boolean;
  onRefresh: () => void;
  onResume: (renterId: string) => void;
  onCancel: (requestId: string) => void;
  onDismiss: () => void;
}

export function InvitationResumeBanner({
  requestId,
  statusData,
  isFetching,
  isCancelling,
  onRefresh,
  onResume,
  onCancel,
  onDismiss,
}: InvitationResumeBannerProps) {
  const t = useTranslations("landlord.renters.onboarding.invitationResume");
  const state = resolveInvitationBannerDisplayState(statusData);
  const isAccepted = state === "accepted";
  const isClosed = state === "closed";
  const isSent = state === "sent";

  return (
    <div
      role="status"
      className={`space-y-3 border p-4 text-xs ${
        isAccepted || isSent
          ? "border-emerald-300 bg-emerald-50/70 text-emerald-950"
          : isClosed
            ? "border-amber-300 bg-amber-50/70 text-amber-950"
            : "border-blue-200 bg-blue-50/50 text-blue-950"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          {isAccepted ? (
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700" />
          ) : isSent ? (
            <MailCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700" />
          ) : (
            <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-blue-700" />
          )}
          <div className="space-y-1">
            <p className="font-bold">{t(`states.${state}.title`)}</p>
            <p className="leading-relaxed">{t(`states.${state}.description`)}</p>
          </div>
        </div>
        <button type="button" onClick={onDismiss} aria-label={t("dismiss")} className="cursor-pointer p-1 text-faint hover:text-ink">
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {isAccepted && statusData?.renterId ? (
          <Button type="button" onClick={() => onResume(statusData.renterId!)} className="h-8 gap-1.5 rounded-none bg-ink px-3 text-xs text-white hover:bg-black">
            <span>{t("continueBtn")}</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Button>
        ) : !isClosed ? (
          <>
            <Button type="button" variant="outline" disabled={isFetching || isCancelling} onClick={onRefresh} className="h-8 gap-1.5 rounded-none bg-white px-3 text-xs">
              <RefreshCw aria-hidden="true" className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
              <span>{isFetching ? t("checking") : t("checkStatus")}</span>
            </Button>
            <Button type="button" variant="outline" disabled={isCancelling} onClick={() => onCancel(requestId)} className="h-8 gap-1.5 rounded-none border-rose-300 bg-white px-3 text-xs font-semibold text-rose-800 hover:bg-rose-50">
              <XCircle aria-hidden="true" className="size-3.5" />
              <span>{isCancelling ? t("cancelling") : t("cancelBtn")}</span>
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}
