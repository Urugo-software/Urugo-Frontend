import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { LandlordRecentFinancialActivityDto } from "@/lib/api/landlord-dashboard.api";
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
  activities: LandlordRecentFinancialActivityDto[];
}

export function LandlordRecentFinancialActivityCard({ activities }: Props) {
  const t = useTranslations("landlord.overview.financials");
  const locale = useLocale() as AppLocale;

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">
          {t("recentTitle")}
        </h3>
        <Link href="/landlord/payments" className="text-xs font-semibold text-brand-blue hover:underline">
          {t("viewAllPayments")}
        </Link>
      </div>

      {activities.length === 0 ? (
        <p className="border border-line bg-surface/40 p-4 text-xs text-body">{t("recentEmpty")}</p>
      ) : (
        <div className="divide-y divide-line border border-line">
          {activities.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-semibold text-ink">
                  {item.renterName} · <span className="font-normal text-body">{item.propertyTitle}</span>
                </p>
                <p className="text-body">
                  {item.paidDate
                    ? t("paidOn", { date: formatDateLocalized(item.paidDate, locale) })
                    : item.status === "EXPIRED" && item.expiredAt
                      ? t("expiredOn", { date: formatDateLocalized(item.expiredAt, locale) })
                      : t("initiatedOn", { date: formatDateLocalized(item.createdAt, locale) })}
                  {item.paymentMethod ? ` · ${item.paymentMethod}` : ""}
                </p>
                {item.coveredMonths.length > 0 ? (
                  <p className="text-ink">
                    {t("coveredMonthsPrefix")}:{" "}
                    {item.coveredMonths
                      .map((m) => `${formatBillingMonth(m.billingYear, m.billingMonth, locale)} (${formatRwfLocalized(m.allocatedAmount, locale)})`)
                      .join(", ")}
                  </p>
                ) : null}
                {item.status === "FAILED" && item.failureReason ? (
                  <p className="text-danger">{t("failureReasonPrefix")}: {item.failureReason}</p>
                ) : null}
              </div>
              <div className="flex items-center gap-2.5">
                <span className="font-ibm text-sm font-bold text-ink">{formatRwfLocalized(item.amount, locale)}</span>
                <StatusBadge label={t(`statuses.${item.status}`)} tone={STATUS_TONE[item.status] ?? "neutral"} />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
