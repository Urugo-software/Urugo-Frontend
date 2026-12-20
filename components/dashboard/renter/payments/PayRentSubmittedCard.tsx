import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatDateTimeLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { InitiateRenterPaymentResultDto } from "@/lib/api/renter-payments.api";
import { formatBillingMonth } from "@/utils/rent-month-selection";

interface Props {
  payment: InitiateRenterPaymentResultDto["payment"];
}

export function PayRentSubmittedCard({ payment }: Props) {
  const t = useTranslations("renter.payments.payRentLive");
  const locale = useLocale() as AppLocale;
  const historyHref = `/renter/payments?leaseId=${encodeURIComponent(payment.leaseId)}`;

  return (
    <div className="space-y-4 border border-line bg-white p-5">
      <h3 className="text-base font-bold text-ink">{t("submittedTitle")}</h3>
      <p className="text-sm text-body">
        {t("submittedDesc", { amount: formatRwfLocalized(payment.amount, locale) })}
      </p>
      {payment.status === "PENDING" && payment.expiresAt ? (
        <p className="border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {t("submittedExpires", { date: formatDateTimeLocalized(payment.expiresAt, locale) })}
        </p>
      ) : null}
      <ul className="list-disc pl-5 text-sm text-ink">
        {payment.coveredMonths.map((m) => (
          <li key={m.rentObligationId}>
            {formatBillingMonth(m.billingYear, m.billingMonth, locale)} —{" "}
            {formatRwfLocalized(m.allocatedAmount, locale)}
          </li>
        ))}
      </ul>
      <Link
        href={historyHref}
        className="inline-block border border-brand bg-brand px-4 py-2 text-sm font-semibold text-white"
      >
        {t("viewHistoryBtn")}
      </Link>
    </div>
  );
}
