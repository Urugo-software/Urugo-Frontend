"use client";

import { useId } from "react";
import { CheckCircle2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { cn } from "@/lib/utils";
import type { RentSelectionErrorKey } from "@/utils/rent-month-selection";
import { MobileMoneyIcon } from "./MobileMoneyIcon";

export type RentPaymentMethod = "mtn_momo" | "airtel_money";

const MOBILE_METHODS: readonly RentPaymentMethod[] = ["mtn_momo", "airtel_money"];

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
  const refId = useId();

  return (
    <Card className="rounded-none border-line bg-white py-0 shadow-2xs">
      <CardContent className="space-y-4 p-4 sm:p-5">
        <div className="space-y-2">
          <span className="block text-xs font-medium uppercase tracking-wide text-faint">{t("methodLabel")}</span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label={t("methodLabel")}>
            {MOBILE_METHODS.map((method) => {
              const active = paymentMethod === method;
              return (
                <button
                  key={method}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onMethodChange(method)}
                  className={cn(
                    "flex items-center justify-between gap-3 border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20",
                    active ? "border-brand/40 bg-brand/[0.04]" : "border-line/70 bg-white hover:border-brand/25 hover:bg-surface/40",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <MobileMoneyIcon method={method} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{t(`methods.${method}`)}</p>
                      <p className="truncate text-xs text-body">{t(`methodSubtitles.${method}`)}</p>
                    </div>
                  </div>
                  {active ? <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-brand" /> : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={refId} className="text-xs font-medium uppercase tracking-wide text-faint">{t("referencePlaceholder")}</Label>
          <Input id={refId} type="text" value={referenceNumber} onChange={(e) => onReferenceChange(e.target.value)} placeholder={t("referencePlaceholder")} className="h-10 max-w-md rounded-none border-line text-sm" />
        </div>

        <Separator />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-faint">
              {t(selectedCount === 1 ? "selectedTotalSingle" : "selectedTotalPlural", { count: selectedCount })}
            </p>
            <p className="font-epilogue text-xl font-bold tabular-nums text-ink">{formatRwfLocalized(effectiveAmount, locale)}</p>
            {validationError && selectedCount > 0 ? <p className="mt-1 text-sm text-danger">{t(`validation.${validationError}`)}</p> : null}
          </div>
          <Button type="button" disabled={Boolean(validationError)} onClick={onReview} className="h-10 rounded-none bg-brand px-6 text-sm font-semibold text-white hover:bg-brand/90 disabled:opacity-50">
            {t("reviewPaymentBtn")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
