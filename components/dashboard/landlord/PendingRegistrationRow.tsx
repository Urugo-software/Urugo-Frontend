"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PendingLandlordInvitationDto } from "@/lib/api/registration.api";
import { Button } from "@/components/ui/button";

interface Props {
  item: PendingLandlordInvitationDto;
  isConfirmingCancel: boolean;
  isCancelling: boolean;
  onRequestCancel: () => void;
  onKeep: () => void;
  onConfirmCancel: () => void;
  extraToggle?: React.ReactNode;
}

export function PendingRegistrationRow({
  item,
  isConfirmingCancel,
  isCancelling,
  onRequestCancel,
  onKeep,
  onConfirmCancel,
  extraToggle,
}: Props) {
  const t = useTranslations("landlord.renters.pendingBanner");
  const renterLabel = item.renterName.trim() || item.renterEmail;
  const statusKey =
    item.agreementStatus === "CHANGES_REQUESTED"
      ? "agreementChangesRequested"
      : item.agreementStatus === "SENT_FOR_REVIEW"
        ? "agreementAwaitingRenter"
        : item.agreementStatus === "CONFIRMED_BY_BOTH"
          ? "agreementConfirmed"
          : "awaitingConsent";
  const continueHref =
    item.agreementId && item.agreementStatus === "CHANGES_REQUESTED"
      ? `/landlord/agreements/${encodeURIComponent(item.agreementId)}`
      : `/landlord/renters/add?requestId=${encodeURIComponent(item.requestId)}`;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
      <div className="flex min-w-0 items-center gap-2">
        <AlertCircle aria-hidden="true" className="size-4 shrink-0 text-amber-700" />
        <p className="truncate">
          <span className="font-semibold">{t("title")}:</span>{" "}
          <span>{t("description", { renter: renterLabel, status: t(`statuses.${statusKey}`) })}</span>
        </p>
        {extraToggle}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {isConfirmingCancel ? (
          <>
            <span className="font-medium text-amber-900">{t("confirmCancelPrompt")}</span>
            <Button type="button" size="sm" variant="outline" disabled={isCancelling} onClick={onKeep} className="h-7 cursor-pointer rounded-none border-amber-400 bg-white px-2.5 text-xs text-ink">
              {t("keepBtn")}
            </Button>
            <Button type="button" size="sm" disabled={isCancelling} onClick={onConfirmCancel} className="h-7 cursor-pointer rounded-none bg-rose-700 px-2.5 text-xs font-semibold text-white hover:bg-rose-800">
              {isCancelling ? t("cancellingBtn") : t("confirmCancelBtn")}
            </Button>
          </>
        ) : (
          <>
            <Link href={continueHref} className="inline-flex h-7 items-center gap-1 border border-amber-500 bg-white px-2.5 text-xs font-semibold text-amber-950 hover:bg-amber-100">
              <span>{t("continueBtn")}</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
            <button type="button" onClick={onRequestCancel} className="inline-flex h-7 cursor-pointer items-center gap-1 border border-rose-300 bg-white px-2.5 text-xs font-semibold text-rose-800 hover:bg-rose-50">
              <XCircle aria-hidden="true" className="size-3.5" />
              <span>{t("cancelBtn")}</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
