import Link from "next/link";
import { Receipt } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LandlordPaymentDto } from "@/api/landlord-payments.api";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { cn } from "@/lib/utils";
import { ENDED_TENANCY_STATUSES } from "@/utils/rental-debt";
import {
  getPaymentStatusTone,
  type LeasePaymentSummary,
} from "@/utils/landlord-tenancies";

interface TenancyPaymentsSectionProps {
  leaseId: string;
  leaseStatus: string;
  payments: LandlordPaymentDto[];
  summary: LeasePaymentSummary;
  isLoading: boolean;
}

export function TenancyPaymentsSection({
  leaseId,
  leaseStatus,
  payments,
  summary,
  isLoading,
}: TenancyPaymentsSectionProps) {
  const t = useTranslations("landlord.tenancies.payments");
  const locale = useLocale() as AppLocale;
  const canReportUnpaid = summary.totalOutstandingRwf > 0 && ENDED_TENANCY_STATUSES.has(leaseStatus);

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-faint">
            {t("heading")}
          </h2>
          <p className="mt-1 text-sm text-body">{t("subtitle")}</p>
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="border border-line bg-surface/40 p-3.5">
          <span className="text-xs text-faint">{t("totalPaidLabel")}</span>
          <p className="mt-1 font-ibm text-base font-bold text-success">
            {formatRwfLocalized(summary.totalPaidRwf, locale)}
          </p>
        </div>
        <div className="border border-line bg-surface/40 p-3.5">
          <span className="text-xs text-faint">{t("outstandingLabel")}</span>
          <p className="mt-1 font-ibm text-base font-bold text-ink">
            {formatRwfLocalized(summary.totalOutstandingRwf, locale)}
          </p>
        </div>
        <div className="border border-line bg-surface/40 p-3.5">
          <span className="text-xs text-faint">{t("recordsCountLabel")}</span>
          <p className="mt-1 font-ibm text-base font-bold text-ink">
            {t("recordsSummary", { paid: summary.paidCount, total: summary.totalCount })}
          </p>
        </div>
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
          {payments.map((payment) => (
            <div
              key={payment.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
            >
              <div className="space-y-0.5">
                <p className="font-semibold text-ink">{t(`types.${payment.paymentType}`)}</p>
                <p className="text-body">
                  {t("dueDate", { date: formatDateLocalized(payment.dueDate, locale) })}
                  {payment.paidDate
                    ? ` · ${t("paidDate", { date: formatDateLocalized(payment.paidDate, locale) })}`
                    : ""}
                  {payment.paymentMethod ? ` · ${payment.paymentMethod}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-ibm text-sm font-bold text-ink">
                  {formatRwfLocalized(payment.amount, locale)}
                </span>
                <StatusBadge
                  label={t(`statuses.${payment.status}`)}
                  tone={getPaymentStatusTone(payment.status)}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
