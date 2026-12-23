"use client";

import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type {
  RentObligationDto,
  VerifiedDestinationSummaryDto,
} from "@/lib/api/renter-payments.api";
import {
  formatBillingMonth,
  formatMoveInPeriodRange,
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

const KNOWN_METHODS = new Set(["mtn_momo", "airtel_money", "bank_transfer", "cash"]);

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
  const t = useTranslations("renter.payments.payRentLive");
  const locale = useLocale() as AppLocale;
  const isSinglePartial =
    selected.length === 1 && effectiveAmount < selected[0]!.remainingBalance;
  const methodLabel = KNOWN_METHODS.has(paymentMethod)
    ? t(`methods.${paymentMethod}`)
    : paymentMethod;
  const networkKey = verifiedDestination?.network.toLowerCase() ?? "";
  const networkLabel = KNOWN_METHODS.has(networkKey)
    ? t(`methods.${networkKey}`)
    : (verifiedDestination?.network ?? "");

  return (
    <div className="space-y-4 border border-line bg-white p-5 shadow-2xs">
      <div>
        <h3 className="text-base font-bold text-ink">{t("reviewTitle")}</h3>
        <p className="mt-1 text-sm text-body">{t("reviewSubtitle")}</p>
      </div>

      <div className="divide-y divide-line border border-line">
        {selected.map((ob) => {
          const allocated = selected.length === 1 ? effectiveAmount : ob.remainingBalance;
          return (
            <div key={ob.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
              <span className="font-medium text-ink">
                {ob.isMoveInPeriodCharge
                  ? t("moveInPeriodShortLabel", {
                      range: formatMoveInPeriodRange(ob.periodStart, ob.periodEnd, locale),
                    })
                  : formatBillingMonth(ob.billingYear, ob.billingMonth, locale)}
                {isSinglePartial ? t("installmentTag") : t("fullBalanceTag")}
              </span>
              <span className="font-ibm font-semibold text-ink">{formatRwfLocalized(allocated, locale)}</span>
            </div>
          );
        })}
        <div className="flex items-center justify-between bg-surface/40 px-4 py-3 text-sm font-bold text-ink">
          <span>{t("totalToPay")}</span>
          <span className="font-ibm">{formatRwfLocalized(effectiveAmount, locale)}</span>
        </div>
      </div>

      <div className="space-y-1 text-sm text-body">
        <p>{t("methodLabel")} <span className="font-medium text-ink">{methodLabel}</span></p>
        {referenceNumber ? <p>{t("referenceLabel")} <span className="font-medium text-ink">{referenceNumber}</span></p> : null}
      </div>

      {verifiedDestination ? (
        <div className="border border-line bg-surface/50 p-3 text-sm text-body">
          <p className="font-semibold text-ink">{t("verifiedDestinationTitle")}</p>
          <p className="mt-0.5">
            {networkLabel} · {verifiedDestination.maskedPhone} · {verifiedDestination.accountHolderName}
          </p>
          <p className="mt-1 text-[13px] text-faint">{t("verifiedDestinationNote")}</p>
        </div>
      ) : (
        <div className="border border-line bg-surface/50 p-3 text-sm text-body">
          {t("noVerifiedDestination")}
        </div>
      )}

      <div className="border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
        {t("manualClaimNotice")}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting}>{t("editSelectionBtn")}</Button>
        <Button type="button" onClick={onConfirm} disabled={isSubmitting}>
          {isSubmitting ? t("submittingBtn") : t("submitRequestBtn")}
        </Button>
      </div>
    </div>
  );
}
