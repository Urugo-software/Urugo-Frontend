"use client";

import { useLocale } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { LandlordPaymentDto } from "@/lib/api/landlord-payments.api";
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
  payment: LandlordPaymentDto;
  isBusy: boolean;
  onConfirm: (id: string) => void;
  onReject: (id: string) => void;
}

export function LandlordPaymentRow({
  payment,
  isBusy,
  onConfirm,
  onReject,
}: Props) {
  const locale = useLocale() as AppLocale;
  const months = payment.coveredMonths ?? [];

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 p-4 text-sm">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-ink">{payment.renter.name}</span>
          <span className="text-xs text-faint">· {payment.lease.property.title}</span>
        </div>
        <p className="font-ibm text-base font-bold text-ink">
          {formatRwfLocalized(payment.amount, locale)}
        </p>
        <p className="text-xs text-body">
          {payment.paidDate
            ? `Paid ${formatDateLocalized(payment.paidDate, locale)}`
            : `Initiated ${formatDateLocalized(payment.createdAt, locale)}`}
          {payment.paymentMethod ? ` · ${payment.paymentMethod}` : ""}
        </p>
        {months.length > 0 ? (
          <p className="text-xs text-ink">
            Months covered:{" "}
            {months
              .map(
                (m) =>
                  `${formatBillingMonth(m.billingYear, m.billingMonth, locale)} (${formatRwfLocalized(m.allocatedAmount, locale)})`,
              )
              .join(", ")}
          </p>
        ) : (
          <p className="text-xs text-faint">Legacy payment (no month allocation recorded)</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <StatusBadge label={payment.status} tone={STATUS_TONE[payment.status] ?? "neutral"} />
        {payment.status === "PENDING" ? (
          <>
            <Button
              type="button"
              size="sm"
              disabled={isBusy}
              onClick={() => onConfirm(payment.id)}
            >
              Confirm
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isBusy}
              onClick={() => onReject(payment.id)}
            >
              Reject
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}
