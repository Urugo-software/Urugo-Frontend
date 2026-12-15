"use client";

import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatDateTimeLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { RentObligationDto } from "@/lib/api/renter-payments.api";
import {
  formatBillingMonth,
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
  obligations: RentObligationDto[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export function ObligationSelectionList({ obligations, selectedIds, onToggle }: Props) {
  const t = useTranslations("renter.payments.payRentLive");
  const locale = useLocale() as AppLocale;
  const selectedSet = new Set(selectedIds);

  if (obligations.length === 0) {
    return (
      <div className="border border-line bg-white p-5 text-sm text-body">
        {t("noObligations")}
      </div>
    );
  }

  return (
    <div className="divide-y divide-line border border-line bg-white">
      {obligations.map((ob) => {
        const isReserved = Boolean(ob.isReservedByPendingPayment || (ob.pendingReservedAmount ?? 0) > 0);
        const selectable = isObligationSelectable(ob);
        const checked = selectedSet.has(ob.id);
        const statusLabel = ob.effectiveStatus in STATUS_TONE
          ? t(`obligationStatuses.${ob.effectiveStatus}`)
          : ob.effectiveStatus;
        const reservedAmt = formatRwfLocalized(ob.pendingReservedAmount ?? ob.remainingBalance, locale);

        return (
          <label
            key={ob.id}
            className={`flex flex-wrap items-center justify-between gap-3 p-4 text-sm ${
              selectable ? "cursor-pointer hover:bg-surface/40" : "bg-surface/20 opacity-80"
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={checked}
                disabled={!selectable}
                onChange={() => onToggle(ob.id)}
                className="mt-1 size-4 accent-brand"
              />
              <div className="space-y-0.5">
                <p className="font-semibold text-ink">
                  {formatBillingMonth(ob.billingYear, ob.billingMonth, locale)}
                </p>
                <p className="text-xs text-body">
                  {t("originalPaid", {
                    original: formatRwfLocalized(ob.expectedAmount, locale),
                    paid: formatRwfLocalized(ob.amountPaid, locale),
                  })}
                  {ob.suspendedAmount > 0
                    ? t("suspendedSuffix", { amount: formatRwfLocalized(ob.suspendedAmount, locale) })
                    : ""}
                </p>
                {isReserved ? (
                  <p className="text-xs text-amber-800">
                    {ob.pendingPaymentExpiresAt
                      ? t("reservedWithExpiry", {
                          amount: reservedAmt,
                          expiresAt: formatDateTimeLocalized(ob.pendingPaymentExpiresAt, locale),
                        })
                      : t("reservedWithoutExpiry", { amount: reservedAmt })}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-ibm font-semibold text-ink">{formatRwfLocalized(ob.remainingBalance, locale)}</p>
                <p className="text-[11px] text-faint">{t("remaining")}</p>
              </div>
              {isReserved ? (
                <StatusBadge label={t("awaitingConfirmation")} tone="warning" />
              ) : (
                <StatusBadge label={statusLabel} tone={STATUS_TONE[ob.effectiveStatus] ?? "neutral"} />
              )}
            </div>
          </label>
        );
      })}
    </div>
  );
}
