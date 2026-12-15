import Link from "next/link";
import { Receipt } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LandlordPaymentDto } from "@/api/landlord-payments.api";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { cn } from "@/lib/utils";
import { getPaymentStatusTone } from "@/utils/landlord-tenancies";
import { formatBillingMonth } from "@/utils/rent-month-selection";
import { ENDED_TENANCY_STATUSES } from "@/utils/rental-debt";

interface TenancyPaymentsSectionProps {
  leaseId: string;
  leaseStatus: string;
  payments: LandlordPaymentDto[];
  totalPaymentsCount: number;
  authoritativeRemainingBalance: number;
  isLoading: boolean;
  isMutatingPayment: boolean;
  onConfirmPayment: (paymentId: string) => void;
  onRequestRejectPayment: (payment: LandlordPaymentDto) => void;
}

export function TenancyPaymentsSection({
  leaseId,
  leaseStatus,
  payments,
  totalPaymentsCount,
  authoritativeRemainingBalance,
  isLoading,
  isMutatingPayment,
  onConfirmPayment,
  onRequestRejectPayment,
}: TenancyPaymentsSectionProps) {
  const t = useTranslations("landlord.tenancies.payments");
  const locale = useLocale() as AppLocale;
  const canReportUnpaid =
    authoritativeRemainingBalance > 0 && ENDED_TENANCY_STATUSES.has(leaseStatus);

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-faint">
            {t("heading")}
          </h2>
          <p className="mt-1 text-sm text-body">
            {t("subtitle")}
            {totalPaymentsCount > payments.length
              ? ` (Showing latest ${payments.length} of ${totalPaymentsCount})`
              : ""}
          </p>
        </div>
        {canReportUnpaid && (
          <Link
            href={`/landlord/renter-history?leaseId=${encodeURIComponent(leaseId)}&action=report`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 rounded-none text-xs")}
          >
            {t("reportUnpaidObligation")}
          </Link>
        )}
      </div>

      {isLoading ? (
        <p className="py-4 text-xs text-body">{t("loading")}</p>
      ) : payments.length === 0 ? (
        <div className="flex items-center gap-2.5 border border-line bg-surface/40 p-4 text-xs text-body">
          <Receipt aria-hidden="true" className="size-4 shrink-0 text-faint" />
          <span>{t("empty")}</span>
        </div>
      ) : (
        <div className="divide-y divide-line border border-line">
          {payments.map((payment) => {
            const months = payment.coveredMonths ?? [];
            return (
              <div key={payment.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                <div className="space-y-0.5">
                  <p className="font-semibold text-ink">{t(`types.${payment.paymentType}`)}</p>
                  <p className="text-body">
                    {t("dueDate", { date: formatDateLocalized(payment.dueDate, locale) })}
                    {payment.paidDate ? ` · ${t("paidDate", { date: formatDateLocalized(payment.paidDate, locale) })}` : ""}
                    {payment.paymentMethod ? ` · ${payment.paymentMethod}` : ""}
                  </p>
                  {months.length > 0 ? (
                    <p className="text-ink">
                      Months: {months.map((m) => `${formatBillingMonth(m.billingYear, m.billingMonth, locale)} (${formatRwfLocalized(m.allocatedAmount, locale)})`).join(", ")}
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-ibm text-sm font-bold text-ink">{formatRwfLocalized(payment.amount, locale)}</span>
                  <StatusBadge label={t(`statuses.${payment.status}`)} tone={getPaymentStatusTone(payment.status)} />
                  {payment.status === "PENDING" ? (
                    <>
                      <Button type="button" size="sm" className="h-7 rounded-none text-xs" disabled={isMutatingPayment} onClick={() => onConfirmPayment(payment.id)}>Confirm</Button>
                      <Button type="button" size="sm" variant="outline" className="h-7 rounded-none text-xs" disabled={isMutatingPayment} onClick={() => onRequestRejectPayment(payment)}>Reject</Button>
                    </>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
