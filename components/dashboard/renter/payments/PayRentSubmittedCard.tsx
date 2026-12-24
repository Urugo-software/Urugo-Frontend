import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { AppLocale } from "@/i18n/config";
import { formatDateTimeLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { InitiateRenterPaymentResultDto } from "@/lib/api/renter-payments.api";
import { cn } from "@/lib/utils";
import { formatBillingMonth } from "@/utils/rent-month-selection";

interface Props {
  payment: InitiateRenterPaymentResultDto["payment"];
}

export function PayRentSubmittedCard({ payment }: Props) {
  const t = useTranslations("renter.payments.payRentLive");
  const locale = useLocale() as AppLocale;
  const historyHref = `/renter/payments?leaseId=${encodeURIComponent(payment.leaseId)}`;

  return (
    <Card className="rounded-none border-line bg-white py-0 shadow-2xs">
      <CardHeader className="flex flex-row items-center gap-2 px-4 pt-5 pb-0 sm:px-6">
        <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-success" />
        <CardTitle className="text-base font-bold text-ink">{t("submittedTitle")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <p className="text-sm text-body">
          {t("submittedDesc", { amount: formatRwfLocalized(payment.amount, locale) })}
        </p>
        {payment.status === "PENDING" && payment.expiresAt ? (
          <p className="border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
            {t("submittedExpires", { date: formatDateTimeLocalized(payment.expiresAt, locale) })}
          </p>
        ) : null}
        <ul className="divide-y divide-line border border-line text-sm text-ink">
          {payment.coveredMonths.map((m) => (
            <li key={m.rentObligationId} className="flex items-center justify-between px-3 py-2">
              <span className="font-medium">{formatBillingMonth(m.billingYear, m.billingMonth, locale)}</span>
              <span className="font-epilogue font-semibold tabular-nums">{formatRwfLocalized(m.allocatedAmount, locale)}</span>
            </li>
          ))}
        </ul>
        <Separator />
        <Link
          href={historyHref}
          className={cn(
            buttonVariants({ variant: "default" }),
            "h-10 rounded-none bg-brand px-5 text-sm font-semibold text-white hover:bg-brand/90",
          )}
        >
          {t("viewHistoryBtn")}
        </Link>
      </CardContent>
    </Card>
  );
}
