"use client";

import { useId } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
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
  const methodId = useId();
  const refId = useId();

  return (
    <Card className="rounded-none border-line bg-white py-0 shadow-2xs">
      <CardContent className="space-y-4 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor={methodId} className="text-xs font-medium uppercase tracking-wide text-faint">
              {t("methodLabel")}
            </Label>
            <select
              id={methodId}
              value={paymentMethod}
              onChange={(e) => onMethodChange(e.target.value as RentPaymentMethod)}
              className="h-10 w-full rounded-none border border-line bg-white px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <option value="mtn_momo">{t("methods.mtn_momo")}</option>
              <option value="airtel_money">{t("methods.airtel_money")}</option>
              <option value="bank_transfer">{t("methods.bank_transfer")}</option>
              <option value="cash">{t("methods.cash")}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={refId} className="text-xs font-medium uppercase tracking-wide text-faint">
              {t("referencePlaceholder")}
            </Label>
            <Input
              id={refId}
              type="text"
              value={referenceNumber}
              onChange={(e) => onReferenceChange(e.target.value)}
              placeholder={t("referencePlaceholder")}
              className="h-10 rounded-none border-line text-sm"
            />
          </div>
        </div>

        <Separator />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-faint">
              {t(selectedCount === 1 ? "selectedTotalSingle" : "selectedTotalPlural", { count: selectedCount })}
            </p>
            <p className="font-ibm text-xl font-bold tabular-nums text-ink">
              {formatRwfLocalized(effectiveAmount, locale)}
            </p>
            {validationError && selectedCount > 0 ? (
              <p className="mt-1 text-sm text-danger">{t(`validation.${validationError}`)}</p>
            ) : null}
          </div>

          <Button
            type="button"
            disabled={Boolean(validationError)}
            onClick={onReview}
            className="h-10 rounded-none bg-brand px-6 text-sm font-semibold text-white hover:bg-brand/90 disabled:opacity-50"
          >
            {t("reviewPaymentBtn")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
