import Link from "next/link";
import { useLocale } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { InitiateRenterPaymentResultDto } from "@/lib/api/renter-payments.api";
import { formatBillingMonth } from "@/utils/rent-month-selection";

interface Props {
  payment: InitiateRenterPaymentResultDto["payment"];
}

export function PayRentSubmittedCard({ payment }: Props) {
  const locale = useLocale() as AppLocale;
  return (
    <div className="space-y-4 border border-line bg-white p-5">
      <h3 className="text-base font-bold text-ink">Payment Request Submitted (Pending)</h3>
      <p className="text-xs text-body">
        Your request for <strong>{formatRwfLocalized(payment.amount, locale)}</strong> is awaiting
        landlord confirmation. Covered months:
      </p>
      <ul className="list-disc pl-5 text-sm text-ink">
        {payment.coveredMonths.map((m) => (
          <li key={m.rentObligationId}>
            {formatBillingMonth(m.billingYear, m.billingMonth, locale)} —{" "}
            {formatRwfLocalized(m.allocatedAmount, locale)}
          </li>
        ))}
      </ul>
      <Link
        href="/renter/payments"
        className="inline-block border border-brand bg-brand px-4 py-2 text-xs font-semibold text-white"
      >
        View Payment History
      </Link>
    </div>
  );
}
