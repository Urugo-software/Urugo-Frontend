import { Clock, XCircle } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { PendingLandlordInvitationDto } from "@/api/registration.api";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized } from "@/i18n/formatting";

interface PendingInvitationsListProps {
  invitations: PendingLandlordInvitationDto[];
  cancellingId: string | null;
  onCancel: (requestId: string) => void;
}

export function PendingInvitationsList({
  invitations,
  cancellingId,
  onCancel,
}: PendingInvitationsListProps) {
  const t = useTranslations("landlord.renters.onboarding.pendingList");
  const locale = useLocale() as AppLocale;

  if (invitations.length === 0) return null;

  return (
    <section className="space-y-2.5 border border-amber-200 bg-amber-50/40 p-4 text-xs">
      <div className="flex items-center gap-2 font-bold text-amber-950">
        <Clock aria-hidden="true" className="size-4 text-amber-700" />
        <span>{t("heading", { count: invitations.length })}</span>
      </div>
      <ul className="divide-y divide-amber-200/70 border border-amber-200 bg-white">
        {invitations.map((inv) => {
          const isBusy = cancellingId === inv.requestId;
          return (
            <li key={inv.requestId} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0 space-y-0.5">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-ink">{inv.renterName}</p>
                  <span className="border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900">
                    {t("pendingConsentBadge")}
                  </span>
                </div>
                <p className="truncate text-body">
                  {inv.renterEmail} &middot;{" "}
                  <span className="text-faint">
                    {t("expiresOn", { date: formatDateLocalized(inv.expiresAt, locale) })}
                  </span>
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={() => onCancel(inv.requestId)}
                className="h-8 cursor-pointer gap-1.5 rounded-none border-rose-300 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-50 disabled:opacity-60"
              >
                <XCircle aria-hidden="true" className="size-3.5" />
                <span>{isBusy ? t("cancelling") : t("cancelBtn")}</span>
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
