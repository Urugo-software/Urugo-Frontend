"use client";

import { CheckCircle2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatDateTimeLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { RentObligationDto } from "@/lib/api/renter-payments.api";
import { cn } from "@/lib/utils";
import {
  formatBillingMonthName,
  isObligationSelectable,
} from "@/utils/rent-month-selection";

const STATUS_TONE: Record<string, StatusTone> = {
  PAID: "success",
  SETTLED: "success",
  WAIVED: "neutral",
  PARTIALLY_PAID: "warning",
  OVERDUE: "danger",
  UNPAID: "neutral",
};

interface Props {
  obligation: RentObligationDto;
  checked: boolean;
  onToggle: (id: string) => void;
}

export function ObligationMonthCard({ obligation: ob, checked, onToggle }: Props) {
  const t = useTranslations("renter.payments.payRentLive");
  const locale = useLocale() as AppLocale;
  const isReserved = Boolean(ob.isReservedByPendingPayment || (ob.pendingReservedAmount ?? 0) > 0);
  const selectable = isObligationSelectable(ob);
  const statusLabel = ob.effectiveStatus in STATUS_TONE
    ? t(`obligationStatuses.${ob.effectiveStatus}`)
    : ob.effectiveStatus;
  const reservedAmt = formatRwfLocalized(ob.pendingReservedAmount ?? ob.remainingBalance, locale);

  return (
    <button
      type="button"
      aria-pressed={checked}
      disabled={!selectable}
      onClick={() => onToggle(ob.id)}
      className={cn(
        "flex w-full min-w-0 flex-col justify-between gap-2.5 overflow-hidden border p-4 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue",
        checked
          ? "border-brand-blue bg-brand-blue/5 shadow-2xs ring-1 ring-brand-blue"
          : selectable
            ? "cursor-pointer border-line bg-white hover:border-brand-blue/50 hover:bg-surface/40"
            : isReserved
              ? "cursor-not-allowed border-amber-200 bg-amber-50/40 opacity-90"
              : "cursor-not-allowed border-line bg-surface/30 opacity-70",
      )}
    >
      <div className="flex w-full min-w-0 flex-wrap items-start justify-between gap-2">
        <span className="min-w-0 break-words text-sm font-bold text-ink">
          {ob.isMoveInPeriodCharge
            ? t("moveInPeriodLabel", { start: ob.periodStart, end: ob.periodEnd })
            : formatBillingMonthName(ob.billingYear, ob.billingMonth, locale)}
        </span>
        {checked ? (
          <CheckCircle2 aria-label={t("monthCardSelected")} className="size-4 shrink-0 text-brand-blue" />
        ) : isReserved ? (
          <StatusBadge label={t("awaitingConfirmation")} tone="warning" className="shrink-0 whitespace-nowrap" />
        ) : (
          <StatusBadge label={statusLabel} tone={STATUS_TONE[ob.effectiveStatus] ?? "neutral"} className="shrink-0 whitespace-nowrap" />
        )}
      </div>

      <div className="min-w-0 space-y-1">
        <p className="font-epilogue break-words text-base font-bold tabular-nums text-ink">
          {formatRwfLocalized(ob.remainingBalance, locale)}
        </p>
        <p className="break-words text-sm text-body">
          {t("originalPaid", {
            original: formatRwfLocalized(ob.expectedAmount, locale),
            paid: formatRwfLocalized(ob.amountPaid, locale),
          })}
          {ob.suspendedAmount > 0
            ? t("suspendedSuffix", { amount: formatRwfLocalized(ob.suspendedAmount, locale) })
            : ""}
        </p>
        {isReserved ? (
          <p className="break-words text-sm leading-relaxed text-amber-800">
            {ob.pendingPaymentExpiresAt
              ? t("reservedWithExpiry", {
                  amount: reservedAmt,
                  expiresAt: formatDateTimeLocalized(ob.pendingPaymentExpiresAt, locale),
                })
              : t("reservedWithoutExpiry", { amount: reservedAmt })}
          </p>
        ) : null}
      </div>
    </button>
  );
}
