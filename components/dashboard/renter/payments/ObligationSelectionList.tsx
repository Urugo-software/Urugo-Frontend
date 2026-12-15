"use client";

import { useLocale } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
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

const STATUS_LABEL: Record<string, string> = {
  PAID: "Paid",
  SETTLED: "Settled",
  WAIVED: "Waived",
  PARTIALLY_PAID: "Partially Paid",
  OVERDUE: "Overdue",
  UNPAID: "Unpaid",
};

interface Props {
  obligations: RentObligationDto[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export function ObligationSelectionList({ obligations, selectedIds, onToggle }: Props) {
  const locale = useLocale() as AppLocale;
  const selectedSet = new Set(selectedIds);

  if (obligations.length === 0) {
    return (
      <div className="border border-line bg-white p-5 text-sm text-body">
        No rent obligations have been generated for this lease yet.
      </div>
    );
  }

  return (
    <div className="divide-y divide-line border border-line bg-white">
      {obligations.map((ob) => {
        const isReserved = Boolean(ob.isReservedByPendingPayment || (ob.pendingReservedAmount ?? 0) > 0);
        const selectable = isObligationSelectable(ob);
        const checked = selectedSet.has(ob.id);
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
                  Original: {formatRwfLocalized(ob.expectedAmount, locale)} · Paid: {formatRwfLocalized(ob.amountPaid, locale)}
                  {ob.suspendedAmount > 0 ? ` · Suspended: ${formatRwfLocalized(ob.suspendedAmount, locale)}` : ""}
                </p>
                {isReserved ? (
                  <p className="text-xs text-amber-800">
                    Awaiting confirmation ({formatRwfLocalized(ob.pendingReservedAmount ?? ob.remainingBalance, locale)} pending) — reserved by an active payment claim. Cancel it or wait for expiry before selecting again.
                  </p>
                ) : null}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-ibm font-semibold text-ink">{formatRwfLocalized(ob.remainingBalance, locale)}</p>
                <p className="text-[11px] text-faint">Remaining</p>
              </div>
              {isReserved ? (
                <StatusBadge label="Awaiting Confirmation" tone="warning" />
              ) : (
                <StatusBadge label={STATUS_LABEL[ob.effectiveStatus] ?? ob.effectiveStatus} tone={STATUS_TONE[ob.effectiveStatus] ?? "neutral"} />
              )}
            </div>
          </label>
        );
      })}
    </div>
  );
}
