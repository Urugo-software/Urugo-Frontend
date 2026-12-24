"use client";

import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { RentObligationDto, VerifiedDestinationSummaryDto } from "@/lib/api/renter-payments.api";
import { formatBillingMonth, formatMoveInPeriodRange } from "@/utils/rent-month-selection";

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
  const isSinglePartial = selected.length === 1 && effectiveAmount < selected[0]!.remainingBalance;
  const methodLabel = KNOWN_METHODS.has(paymentMethod) ? t(`methods.${paymentMethod}`) : paymentMethod;
  const networkKey = verifiedDestination?.network.toLowerCase() ?? "";
  const networkLabel = KNOWN_METHODS.has(networkKey) ? t(`methods.${networkKey}`) : (verifiedDestination?.network ?? "");

  return (
    <Card className="rounded-none border-line bg-white py-0 shadow-2xs">
      <CardHeader className="px-4 pt-5 pb-0 sm:px-6">
        <CardTitle className="text-base font-bold text-ink">{t("reviewTitle")}</CardTitle>
        <CardDescription className="text-sm text-body">{t("reviewSubtitle")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="divide-y divide-line border border-line">
          {selected.map((ob) => {
            const allocated = selected.length === 1 ? effectiveAmount : ob.remainingBalance;
            const periodLabel = ob.isMoveInPeriodCharge
              ? t("moveInPeriodShortLabel", { range: formatMoveInPeriodRange(ob.periodStart, ob.periodEnd, locale) })
              : formatBillingMonth(ob.billingYear, ob.billingMonth, locale);
            return (
              <div key={ob.id} className="flex items-center justify-between px-4 py-2.5 text-sm">
                <span className="font-medium text-ink">
                  {periodLabel}
                  {isSinglePartial ? t("installmentTag") : t("fullBalanceTag")}
                </span>
                <span className="font-epilogue font-semibold tabular-nums text-ink">{formatRwfLocalized(allocated, locale)}</span>
              </div>
            );
          })}
          <div className="flex items-center justify-between bg-surface/40 px-4 py-3 text-sm font-bold text-ink">
            <span>{t("totalToPay")}</span>
            <span className="font-epilogue text-base tabular-nums">{formatRwfLocalized(effectiveAmount, locale)}</span>
          </div>
        </div>

        <div className="space-y-1 text-sm text-body">
          <p>{t("methodLabel")} <span className="font-medium text-ink">{methodLabel}</span></p>
          {referenceNumber ? <p>{t("referenceLabel")} <span className="font-medium text-ink">{referenceNumber}</span></p> : null}
        </div>

        {verifiedDestination ? (
          <div className="border border-line bg-surface/50 p-3 text-sm text-body">
            <p className="font-semibold text-ink">{t("verifiedDestinationTitle")}</p>
            <p className="mt-0.5">{networkLabel} · {verifiedDestination.maskedPhone} · {verifiedDestination.accountHolderName}</p>
            <p className="mt-1 text-[13px] text-faint">{t("verifiedDestinationNote")}</p>
          </div>
        ) : (
          <div className="border border-line bg-surface/50 p-3 text-sm text-body">{t("noVerifiedDestination")}</div>
        )}

        <div className="border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{t("manualClaimNotice")}</div>
      </CardContent>
      <Separator />
      <CardFooter className="flex flex-wrap items-center justify-end gap-2 px-4 py-4 sm:px-6">
        <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting} className="h-10 rounded-none border-line px-5 font-semibold">
          {t("editSelectionBtn")}
        </Button>
        <Button type="button" onClick={onConfirm} disabled={isSubmitting} className="h-10 rounded-none bg-brand px-6 font-semibold text-white hover:bg-brand/90">
          {isSubmitting ? t("submittingBtn") : t("submitRequestBtn")}
        </Button>
      </CardFooter>
    </Card>
  );
}
