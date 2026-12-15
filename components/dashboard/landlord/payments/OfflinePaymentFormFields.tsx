"use client";

import { useLocale } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";

export type OfflinePaymentMethod = "cash" | "bank_transfer" | "mtn_momo" | "airtel_money";

interface Props {
  canUsePartial: boolean;
  requiredFullTotal: number;
  effectiveAmount: number;
  selectedCount: number;
  validationError: string | null;
  customAmount: string;
  paymentMethod: OfflinePaymentMethod;
  paidDate: string;
  transactionId: string;
  notes: string;
  disabled: boolean;
  onCustomAmountChange: (v: string) => void;
  onMethodChange: (v: OfflinePaymentMethod) => void;
  onPaidDateChange: (v: string) => void;
  onTransactionIdChange: (v: string) => void;
  onNotesChange: (v: string) => void;
}

export function OfflinePaymentFormFields({
  canUsePartial,
  requiredFullTotal,
  effectiveAmount,
  selectedCount,
  validationError,
  customAmount,
  paymentMethod,
  paidDate,
  transactionId,
  notes,
  disabled,
  onCustomAmountChange,
  onMethodChange,
  onPaidDateChange,
  onTransactionIdChange,
  onNotesChange,
}: Props) {
  const locale = useLocale() as AppLocale;

  return (
    <div className="space-y-3">
      {canUsePartial ? (
        <div className="space-y-1">
          <label className="text-xs font-semibold text-ink">
            Amount Received (RWF — optional partial installment up to {formatRwfLocalized(requiredFullTotal, locale)})
          </label>
          <input
            type="text"
            inputMode="numeric"
            disabled={disabled}
            placeholder={String(requiredFullTotal)}
            value={customAmount}
            onChange={(e) => onCustomAmountChange(e.target.value)}
            className="h-9 w-full border border-line bg-white px-3 text-sm"
          />
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-ink">Payment Method</label>
          <select value={paymentMethod} disabled={disabled} onChange={(e) => onMethodChange(e.target.value as OfflinePaymentMethod)} className="h-9 w-full border border-line bg-white px-2.5 text-sm">
            <option value="cash">Cash</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="mtn_momo">MTN Mobile Money (Offline)</option>
            <option value="airtel_money">Airtel Money (Offline)</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-ink">Payment Date</label>
          <input type="date" value={paidDate} disabled={disabled} onChange={(e) => onPaidDateChange(e.target.value)} className="h-9 w-full border border-line bg-white px-2.5 text-sm" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input type="text" value={transactionId} disabled={disabled} onChange={(e) => onTransactionIdChange(e.target.value)} placeholder="Reference / Receipt # (optional)" className="h-9 w-full border border-line bg-white px-2.5 text-sm" />
        <input type="text" value={notes} disabled={disabled} onChange={(e) => onNotesChange(e.target.value)} placeholder="Internal notes (optional)" className="h-9 w-full border border-line bg-white px-2.5 text-sm" />
      </div>

      <div className="flex items-center justify-between border border-line bg-surface/50 px-3 py-2.5 text-xs">
        <span className="text-body">Total to record ({selectedCount} month{selectedCount === 1 ? "" : "s"})</span>
        <span className="font-ibm text-sm font-bold text-ink">{formatRwfLocalized(effectiveAmount, locale)}</span>
      </div>
      {validationError ? <p className="text-xs text-danger">{validationError}</p> : null}
    </div>
  );
}
