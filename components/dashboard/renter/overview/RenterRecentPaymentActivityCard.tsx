import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { RenterRecentPaymentActivityDto } from "@/lib/api/renter-payments.api";
import { formatBillingMonth } from "@/utils/rent-month-selection";

const STATUS_TONE: Record<string, StatusTone> = {
  CONFIRMED: "success",
  PAID: "success",
  PENDING: "warning",
  FAILED: "danger",
  CANCELLED: "neutral",
  EXPIRED: "neutral",
  REFUNDED: "warning",
  REVERSED: "danger",
};

interface Props {
  payments: RenterRecentPaymentActivityDto[];
}

export function RenterRecentPaymentActivityCard({ payments }: Props) {
  const t = useTranslations("renter.overview.financials");
  const locale = useLocale() as AppLocale;

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("recentTitle")}</h3>
        <Link href="/renter/payments" className="text-sm font-semibold text-brand-blue hover:underline">
          {t("viewAllPayments")}
        </Link>
      </div>

      {payments.length === 0 ? (
        <p className="border border-line bg-surface/40 p-4 text-sm text-body">{t("recentEmpty")}</p>
      ) : (
        <div className="divide-y divide-line border border-line">
          {payments.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
              <div className="space-y-0.5">
                <p className="font-epilogue text-sm font-bold text-ink">{formatRwfLocalized(p.amount, locale)}</p>
                <p className="text-body">
                  {p.paidDate
                    ? t("paidOn", { date: formatDateLocalized(p.paidDate, locale) })
                    : p.status === "EXPIRED" && p.expiredAt
                      ? t("expiredOn", { date: formatDateLocalized(p.expiredAt, locale) })
                      : t("initiatedOn", { date: formatDateLocalized(p.createdAt, locale) })}
                </p>
                {p.coveredMonths.length > 0 ? (
                  <p className="text-ink">
                    {t("coveredMonthsPrefix")}:{" "}
                    {p.coveredMonths
                      .map((m) => `${formatBillingMonth(m.billingYear, m.billingMonth, locale)} (${formatRwfLocalized(m.allocatedAmount, locale)})`)
                      .join(", ")}
                  </p>
                ) : null}
                {p.status === "FAILED" && p.failureReason ? (
                  <p className="text-danger">{t("failureReasonPrefix")}: {p.failureReason}</p>
                ) : null}
              </div>
              <StatusBadge label={t(`statuses.${p.status}`)} tone={STATUS_TONE[p.status] ?? "neutral"} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
