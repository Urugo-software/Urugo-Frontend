"use client";

import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatDateTimeLocalized, formatRwfLocalized } from "@/i18n/formatting";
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
  const t = useTranslations("renter.payments.live");
  const locale = useLocale() as AppLocale;
  const showFailureReason = payment.status === "FAILED" && Boolean(payment.failureReason);
  const statusLabel = payment.status in STATUS_TONE ? t(`statuses.${payment.status}`) : payment.status;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
      <div className="space-y-1">
        <p className="font-epilogue font-semibold text-ink">
          {formatRwfLocalized(payment.amount, locale)}
        </p>
        <p className="text-sm text-body">
          {payment.paidDate
            ? t("paidDate", { date: formatDateLocalized(payment.paidDate, locale) })
            : t("initiatedDate", { date: formatDateLocalized(payment.createdAt, locale) })}
          {payment.status === "PENDING" && payment.expiresAt
            ? ` · ${t("expiresAt", { date: formatDateTimeLocalized(payment.expiresAt, locale) })}`
            : ""}
          {payment.status === "EXPIRED" && payment.expiredAt
            ? ` · ${t("expiredAt", { date: formatDateTimeLocalized(payment.expiredAt, locale) })}`
            : ""}
        </p>
        {payment.coveredMonths.length > 0 ? (
          <p className="text-sm text-ink">
            {t("monthsPrefix")}{" "}
            {payment.coveredMonths
              .map(
                (m) =>
                  `${formatBillingMonth(m.billingYear, m.billingMonth, locale)} (${formatRwfLocalized(m.allocatedAmount, locale)})`,
              )
              .join(", ")}
          </p>
        ) : null}
        {showFailureReason ? (
          <p className="text-sm text-danger">{t("failureReason", { reason: payment.failureReason! })}</p>
        ) : null}
        {payment.status === "PENDING" ? (
          <p className="text-sm text-amber-800">{t("pendingStatusHint")}</p>
        ) : null}
        {payment.status === "EXPIRED" ? (
          <p className="text-sm text-body">{t("expiredStatusHint")}</p>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <StatusBadge label={statusLabel} tone={STATUS_TONE[payment.status] ?? "neutral"} />
        {payment.status === "PENDING" ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={isCancelling}
            onClick={() => onCancel(payment.id)}
          >
            {t("cancelButton")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
