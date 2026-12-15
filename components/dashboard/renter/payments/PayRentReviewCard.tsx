"use client";

import { useLocale } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type {
  RentObligationDto,
  VerifiedDestinationSummaryDto,
} from "@/lib/api/renter-payments.api";
import {
  formatBillingMonth,
  formatPaymentNetworkLabel,
} from "@/utils/rent-month-selection";

interface Props {
  selected: RentObligationDto[];
  effectiveAmount: number;
  paymentMethod: string;
  referenceNumber: string;
  verifiedDestination?: VerifiedDestinationSummaryDto | null;
  isSubmitting: boolean;
  onBack: () => void;
  onConfirm: () => void;
}

export function PayRentReviewCard({
  selected,
  effectiveAmount,
  paymentMethod,
  referenceNumber,
  verifiedDestination = null,
  isSubmitting,
  onBack,
  onConfirm,
}: Props) {
  const locale = useLocale() as AppLocale;
  const isSinglePartial =
    selected.length === 1 && effectiveAmount < selected[0]!.remainingBalance;

  return (
    <div className="space-y-4 border border-line bg-white p-5 shadow-2xs">
      <div>
        <h3 className="text-base font-bold text-ink">Review Rent Payment</h3>
        <p className="mt-1 text-xs text-body">
          Confirm the exact rent months and total amount below before submitting.
        </p>
      </div>

      <div className="divide-y divide-line border border-line">
        {selected.map((ob) => {
          const allocated = selected.length === 1 ? effectiveAmount : ob.remainingBalance;
          return (
            <div key={ob.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
              <span className="font-medium text-ink">
                {formatBillingMonth(ob.billingYear, ob.billingMonth, locale)}
                {isSinglePartial ? " (Installment)" : " (Full remaining balance)"}
              </span>
              <span className="font-ibm font-semibold text-ink">{formatRwfLocalized(allocated, locale)}</span>
            </div>
          );
        })}
        <div className="flex items-center justify-between bg-surface/40 px-4 py-3 text-sm font-bold text-ink">
          <span>Total to Pay</span>
          <span className="font-ibm">{formatRwfLocalized(effectiveAmount, locale)}</span>
        </div>
      </div>

      <div className="space-y-1 text-xs text-body">
        <p>Payment method: <span className="font-medium text-ink">{paymentMethod}</span></p>
        {referenceNumber ? <p>Reference: <span className="font-medium text-ink">{referenceNumber}</span></p> : null}
      </div>

      {verifiedDestination ? (
        <div className="border border-line bg-surface/50 p-3 text-xs text-body">
          <p className="font-semibold text-ink">Landlord Verified Default Destination</p>
          <p className="mt-0.5">
            {formatPaymentNetworkLabel(verifiedDestination.network)} · {verifiedDestination.maskedPhone} · {verifiedDestination.accountHolderName}
          </p>
          <p className="mt-1 text-[11px] text-faint">
            Displayed for reference only — submitting does not initiate an automatic Mobile Money charge.
          </p>
        </div>
      ) : (
        <div className="border border-line bg-surface/50 p-3 text-xs text-body">
          Your landlord has not yet verified a default Mobile Money destination. Submitting records a manual pending claim for your landlord to confirm.
        </div>
      )}

      <div className="border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
        Direct Mobile Money gateway collection is not yet active. Submitting creates a{" "}
        <strong>Pending</strong> payment claim. Rent balances update only after landlord confirmation.
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting}>Edit Selection</Button>
        <Button type="button" onClick={onConfirm} disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit Payment Request"}
        </Button>
      </div>
    </div>
  );
}
