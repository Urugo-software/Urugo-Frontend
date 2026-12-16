import Link from "next/link";
import { RotateCcw, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface RenterInvitationActionBarProps {
  requestId: string;
  renterId?: string;
  continueRenterId?: string;
  isManualActive: boolean;
  isAccepted: boolean;
  isClosed: boolean;
  isCancelling: boolean;
  onReset: () => void;
  onContinueToTenancy?: (renterId: string) => void;
  onCancelInvitation?: (requestId: string) => void;
}

export function RenterInvitationActionBar({
  requestId,
  renterId,
  continueRenterId,
  isManualActive,
  isAccepted,
  isClosed,
  isCancelling,
  onReset,
  onContinueToTenancy,
  onCancelInvitation,
}: RenterInvitationActionBarProps) {
  const t = useTranslations("landlord.renters.invitation");
  const prefix = isManualActive ? "manual.result" : "result";

  return (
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
      {!isManualActive && !isAccepted && !isClosed && onCancelInvitation && (
        <Button type="button" variant="outline" disabled={isCancelling} onClick={() => onCancelInvitation(requestId)} className="h-9 cursor-pointer gap-1.5 rounded-none border-rose-300 bg-white px-4 text-xs font-semibold text-rose-800 hover:bg-rose-50 disabled:opacity-60">
          <XCircle className="size-3.5" />
          <span>{isCancelling ? t("result.cancelling") : t("result.cancelInvitation")}</span>
        </Button>
      )}
      {isManualActive && renterId && (
        <Link href={`/landlord/renters/${encodeURIComponent(renterId)}`} className="inline-flex h-9 items-center border border-line bg-white px-4 text-xs font-semibold text-ink transition-colors hover:bg-surface">
          {t("manual.result.viewProfile")}
        </Link>
      )}
      <Link href="/landlord/renters" className={`inline-flex h-9 items-center px-4 text-xs font-semibold transition-colors ${continueRenterId ? "border border-line bg-white text-ink hover:bg-surface" : "bg-ink text-white hover:bg-black"}`}>
        {t("result.backToRenters")}
      </Link>
    </div>
  );
}
