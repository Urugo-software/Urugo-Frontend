"use client";

import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { RentSelectionErrorKey } from "@/utils/rent-month-selection";

export type RentPaymentMethod = "mtn_momo" | "airtel_money" | "bank_transfer" | "cash";

interface Props {
  paymentMethod: RentPaymentMethod;
  referenceNumber: string;
  selectedCount: number;
  effectiveAmount: number;
  validationError: RentSelectionErrorKey | null;
  onMethodChange: (method: RentPaymentMethod) => void;
  onReferenceChange: (ref: string) => void;
  onReview: () => void;
}

export function PayRentMethodBar({
  paymentMethod,
  referenceNumber,
  selectedCount,
  effectiveAmount,
  validationError,
  onMethodChange,
  onReferenceChange,
  onReview,
}: Props) {
  const t = useTranslations("renter.payments.payRentLive");
  const locale = useLocale() as AppLocale;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 border border-line bg-white p-4 sm:grid-cols-2">
        <select
          value={paymentMethod}
          onChange={(e) => onMethodChange(e.target.value as RentPaymentMethod)}
          className="border border-line px-3 py-2 text-sm"
        >
          <option value="mtn_momo">{t("methods.mtn_momo")}</option>
          <option value="airtel_money">{t("methods.airtel_money")}</option>
          <option value="bank_transfer">{t("methods.bank_transfer")}</option>
          <option value="cash">{t("methods.cash")}</option>
        </select>
        <input
          type="text"
          value={referenceNumber}
          onChange={(e) => onReferenceChange(e.target.value)}
          placeholder={t("referencePlaceholder")}
          className="border border-line px-3 py-2 text-sm"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-white p-4">
        <div>
          <p className="text-sm text-faint">
            {t(selectedCount === 1 ? "selectedTotalSingle" : "selectedTotalPlural", { count: selectedCount })}
          </p>
          <p className="font-ibm text-lg font-bold text-ink">
            {formatRwfLocalized(effectiveAmount, locale)}
          </p>
          {validationError ? <p className="text-sm text-danger">{t(`validation.${validationError}`)}</p> : null}
        </div>
        <Button type="button" disabled={Boolean(validationError)} onClick={onReview}>
          {t("reviewPaymentBtn")}
        </Button>
      </div>
    </div>
  );
}
