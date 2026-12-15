"use client";

import { useLocale } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { RenterPaymentDto } from "@/lib/api/renter-payments.api";
import { formatBillingMonth } from "@/utils/rent-month-selection";

const STATUS_TONE: Record<string, StatusTone> = {
  CONFIRMED: "success",
  PAID: "success",
  PENDING: "warning",
  FAILED: "danger",
  CANCELLED: "neutral",
  EXPIRED: "neutral",
  REFUNDED: "warning",
  REVERSED: "danger",
};

interface Props {
  payment: RenterPaymentDto;
  isCancelling: boolean;
  onCancel: (paymentId: string) => void;
}

export function RenterPaymentHistoryRow({ payment, isCancelling, onCancel }: Props) {
  const locale = useLocale() as AppLocale;
  const showFailureReason = payment.status === "FAILED" && Boolean(payment.failureReason);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
      <div className="space-y-1">
        <p className="font-ibm font-semibold text-ink">
          {formatRwfLocalized(payment.amount, locale)}
        </p>
        <p className="text-xs text-body">
          {payment.paidDate
            ? `Paid ${formatDateLocalized(payment.paidDate, locale)}`
            : `Initiated ${formatDateLocalized(payment.createdAt, locale)}`}
          {payment.status === "PENDING" && payment.expiresAt
            ? ` · Expires ${formatDateLocalized(payment.expiresAt, locale)}`
            : ""}
          {payment.status === "EXPIRED" && payment.expiredAt
            ? ` · Expired ${formatDateLocalized(payment.expiredAt, locale)}`
            : ""}
        </p>
        {payment.coveredMonths.length > 0 ? (
          <p className="text-xs text-ink">
            Months:{" "}
            {payment.coveredMonths
              .map(
                (m) =>
                  `${formatBillingMonth(m.billingYear, m.billingMonth, locale)} (${formatRwfLocalized(m.allocatedAmount, locale)})`,
              )
              .join(", ")}
          </p>
        ) : null}
        {showFailureReason ? (
          <p className="text-xs text-danger">Reason: {payment.failureReason}</p>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <StatusBadge label={payment.status} tone={STATUS_TONE[payment.status] ?? "neutral"} />
        {payment.status === "PENDING" ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isCancelling}
            onClick={() => onCancel(payment.id)}
          >
            Cancel
          </Button>
        ) : null}
      </div>
    </div>
  );
}
