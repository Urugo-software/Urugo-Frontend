import { ArrowRight, CheckCircle2, Clock, RefreshCw, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RegistrationRequestStatusResponse } from "@/api/registration.api";
import { Button } from "@/components/ui/button";

type RegistrationRequestStatusData = RegistrationRequestStatusResponse["data"];

interface InvitationResumeBannerProps {
  requestId: string;
  statusData?: RegistrationRequestStatusData;
  isFetching: boolean;
  onRefresh: () => void;
  onResume: (renterId: string) => void;
  onDismiss: () => void;
}

export function InvitationResumeBanner({
  requestId,
  statusData,
  isFetching,
  onRefresh,
  onResume,
  onDismiss,
}: InvitationResumeBannerProps) {
  const t = useTranslations("landlord.renters.onboarding.invitationResume");
  const isCompleted = statusData?.status === "COMPLETED" && Boolean(statusData.renterId);
  const isExpired = statusData?.status === "EXPIRED" || statusData?.status === "CANCELLED";

  return (
    <div
      role="status"
      className={`space-y-3 border p-4 text-xs ${
        isCompleted
          ? "border-emerald-300 bg-emerald-50/70 text-emerald-950"
          : isExpired
            ? "border-amber-300 bg-amber-50/70 text-amber-950"
            : "border-blue-200 bg-blue-50/50 text-blue-950"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          {isCompleted ? (
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700" />
          ) : (
            <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-blue-700" />
          )}
          <div className="space-y-1">
            <p className="font-bold">
              {isCompleted ? t("completedTitle") : isExpired ? t("expiredTitle") : t("pendingTitle")}
            </p>
            <p className="leading-relaxed">
              {isCompleted ? t("completedDesc") : isExpired ? t("expiredDesc") : t("pendingDesc")}
            </p>
            <p className="font-mono text-[11px] opacity-80">{t("referenceLabel", { requestId })}</p>
          </div>
        </div>
        <button type="button" onClick={onDismiss} aria-label={t("dismiss")} className="p-1 text-faint hover:text-ink">
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {isCompleted && statusData?.renterId ? (
          <Button type="button" onClick={() => onResume(statusData.renterId!)} className="h-8 gap-1.5 rounded-none bg-ink px-3 text-xs text-white hover:bg-black">
            <span>{t("continueBtn")}</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Button>
        ) : (
          <Button type="button" variant="outline" disabled={isFetching} onClick={onRefresh} className="h-8 gap-1.5 rounded-none bg-white px-3 text-xs">
            <RefreshCw aria-hidden="true" className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
            <span>{isFetching ? t("checking") : t("checkStatus")}</span>
          </Button>
        )}
      </div>
    </div>
  );
}
