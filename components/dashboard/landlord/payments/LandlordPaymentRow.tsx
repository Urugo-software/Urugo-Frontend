"use client";

import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatDateTimeLocalized, formatRwfLocalized } from "@/i18n/formatting";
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
  const t = useTranslations("landlord.payments.live");
  const tMethods = useTranslations("renter.payments.payRentLive.methods");
  const locale = useLocale() as AppLocale;
  const months = payment.coveredMonths ?? [];
  const method = payment.paymentMethod;
  const methodLabel = method && tMethods.has(method) ? tMethods(method) : method;
  const statusLabel = payment.status in STATUS_TONE ? t(`statuses.${payment.status}`) : payment.status;
  const showPendingExpiry = payment.status === "PENDING" && Boolean(payment.expiresAt);
  const showExpiredAt = payment.status === "EXPIRED" && Boolean(payment.expiredAt);
  const showFailureReason = payment.status === "FAILED" && Boolean(payment.failureReason);

  const isPending = payment.status === "PENDING";

  return (
    <div
      className={
        isPending
          ? "flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-amber-400 bg-amber-50/30 p-4 text-sm"
          : "flex flex-wrap items-center justify-between gap-4 p-4 text-sm"
      }
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-ink">{payment.renter.name}</span>
          <span className="text-xs text-faint">· {payment.lease.property.title}</span>
          {isPending ? (
            <span className="text-xs font-medium text-amber-800">· {t("needsReviewHint")}</span>
          ) : null}
        </div>
        <p className="font-ibm text-base font-bold text-ink">
          {formatRwfLocalized(payment.amount, locale)}
        </p>
        <p className="text-xs text-body">
          {payment.paidDate
            ? t("paidDate", { date: formatDateLocalized(payment.paidDate, locale) })
            : t("initiatedDate", { date: formatDateLocalized(payment.createdAt, locale) })}
          {methodLabel ? ` · ${methodLabel}` : ""}
          {showPendingExpiry
            ? ` · ${t("expiresAt", { date: formatDateTimeLocalized(payment.expiresAt!, locale) })}`
            : ""}
          {showExpiredAt
            ? ` · ${t("expiredAt", { date: formatDateTimeLocalized(payment.expiredAt!, locale) })}`
            : ""}
        </p>
        {months.length > 0 ? (
          <p className="text-xs text-ink">
            {t("monthsCovered")}{" "}
            {months
              .map(
                (m) =>
                  `${formatBillingMonth(m.billingYear, m.billingMonth, locale)} (${formatRwfLocalized(m.allocatedAmount, locale)})`,
              )
              .join(", ")}
          </p>
        ) : (
          <p className="text-xs text-faint">{t("legacyNoAllocation")}</p>
        )}
        {showFailureReason ? (
          <p className="text-xs text-danger">{t("failureReason", { reason: payment.failureReason! })}</p>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <StatusBadge label={statusLabel} tone={STATUS_TONE[payment.status] ?? "neutral"} />
        {payment.status === "PENDING" ? (
          <>
            <Button type="button" size="sm" disabled={isBusy} onClick={() => onConfirm(payment.id)}>
              {t("confirmBtn")}
            </Button>
            <Button type="button" size="sm" variant="outline" disabled={isBusy} onClick={() => onReject(payment.id)}>
              {t("rejectBtn")}
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}
