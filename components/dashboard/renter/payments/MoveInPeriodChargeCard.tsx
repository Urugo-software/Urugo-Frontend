import { CheckCircle2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { AppLocale } from "@/i18n/config";
import { formatDateTimeLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { RentObligationDto } from "@/lib/api/renter-payments.api";
import { cn } from "@/lib/utils";
import { formatMoveInPeriodRange, isObligationPayableNow } from "@/utils/rent-month-selection";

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
  maxReached: boolean;
  onToggle: (id: string) => void;
}

export function MoveInPeriodChargeCard({ obligation: ob, checked, maxReached, onToggle }: Props) {
  const t = useTranslations("renter.payments.payRentLive");
  const locale = useLocale() as AppLocale;
  const isReserved = Boolean(ob.isReservedByPendingPayment || (ob.pendingReservedAmount ?? 0) > 0);
  const selectable = isObligationPayableNow(ob) && (checked || !maxReached);
  const statusLabel = ob.effectiveStatus in STATUS_TONE ? t(`obligationStatuses.${ob.effectiveStatus}`) : ob.effectiveStatus;
  const range = formatMoveInPeriodRange(ob.periodStart, ob.periodEnd, locale);
  const reservedAmt = formatRwfLocalized(ob.pendingReservedAmount ?? ob.remainingBalance, locale);

  return (
    <Card
      className={cn(
        "rounded-none py-0 shadow-2xs transition-colors",
        checked ? "border-brand bg-brand/5 ring-1 ring-brand" : isReserved ? "border-amber-200 bg-amber-50/40" : "border-line bg-white",
      )}
    >
      <CardContent className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <p className="text-sm font-semibold text-ink">{t("moveInTitle")}</p>
            <p className="text-sm text-body">{t("moveInPeriodRange", { range })}</p>
          </div>
          {isReserved ? (
            <StatusBadge label={t("awaitingConfirmation")} tone="warning" />
          ) : (
            <StatusBadge label={statusLabel} tone={STATUS_TONE[ob.effectiveStatus] ?? "neutral"} />
          )}
        </div>
        <Separator />
        <div className="grid grid-cols-1 gap-2 text-sm text-body sm:grid-cols-3">
          <div>
            <span className="block text-xs font-medium uppercase tracking-wide text-faint">{t("remaining")}</span>
            <span className="font-ibm text-lg font-bold tabular-nums text-ink">{formatRwfLocalized(ob.remainingBalance, locale)}</span>
          </div>
          <div className="sm:self-end">{t("moveInAgreedAmount", { amount: formatRwfLocalized(ob.expectedAmount, locale) })}</div>
          <div className="sm:self-end">{t("moveInDueDate", { date: ob.dueDate.slice(0, 10) })}</div>
        </div>
        {isReserved ? (
          <p className="text-sm leading-relaxed text-amber-800">
            {ob.pendingPaymentExpiresAt
              ? t("reservedWithExpiry", { amount: reservedAmt, expiresAt: formatDateTimeLocalized(ob.pendingPaymentExpiresAt, locale) })
              : t("reservedWithoutExpiry", { amount: reservedAmt })}
          </p>
        ) : (
          <Button type="button" size="sm" variant={checked ? "default" : "outline"} disabled={!selectable} onClick={() => onToggle(ob.id)} aria-pressed={checked} className={cn("h-9 gap-1.5 rounded-none px-4 font-semibold", checked ? "bg-brand text-white hover:bg-brand/90" : "border-line text-ink hover:bg-surface")}>
            {checked ? <CheckCircle2 aria-hidden="true" className="size-4" /> : null}
            {checked ? t("moveInSelectedBtn") : t("moveInSelectBtn")}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
