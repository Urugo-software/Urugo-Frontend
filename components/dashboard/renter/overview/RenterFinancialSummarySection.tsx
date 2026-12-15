import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { RenterDashboardStatsDto } from "@/lib/api/renter-payments.api";

interface Props {
  data: RenterDashboardStatsDto;
}

export function RenterFinancialSummarySection({ data }: Props) {
  const t = useTranslations("renter.overview.financials");
  const locale = useLocale() as AppLocale;
  const { summary, leases } = data;

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="border border-line bg-white p-4 shadow-2xs">
          <span className="text-xs font-semibold uppercase text-faint">{t("totalPaid")}</span>
          <p className="mt-2 font-ibm text-xl font-bold text-success">{formatRwfLocalized(summary.totalCollected, locale)}</p>
          <p className="mt-1 text-xs text-body">{t("totalPaidHelper", { paid: summary.obligations.paid, partial: summary.obligations.partiallyPaid })}</p>
        </div>
        <div className="border border-line bg-white p-4 shadow-2xs">
          <span className="text-xs font-semibold uppercase text-faint">{t("outstandingBalance")}</span>
          <p className="mt-2 font-ibm text-xl font-bold text-ink">{formatRwfLocalized(summary.totalOutstandingBalance, locale)}</p>
          <p className="mt-1 text-xs text-body">{t("outstandingHelper", { unpaid: summary.obligations.unpaid, overdue: summary.obligations.overdue })}</p>
        </div>
        <div className="border border-line bg-white p-4 shadow-2xs">
          <span className="text-xs font-semibold uppercase text-faint">{t("overdueBalance")}</span>
          <p className="mt-2 font-ibm text-xl font-bold text-danger">{formatRwfLocalized(summary.overdueBalance, locale)}</p>
          <p className="mt-1 text-xs text-body">{t("overdueHelper")}</p>
        </div>
        <div className="border border-line bg-white p-4 shadow-2xs">
          <span className="text-xs font-semibold uppercase text-faint">{t("upcomingBalance")}</span>
          <p className="mt-2 font-ibm text-xl font-bold text-ink">{formatRwfLocalized(summary.upcomingBalance, locale)}</p>
          <p className="mt-1 text-xs text-body">{t("upcomingHelper")}</p>
        </div>
      </div>

      {summary.pendingClaimsCount > 0 ? (
        <div className="border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          {t("pendingClaimsBanner", {
            count: summary.pendingClaimsCount,
            amount: formatRwfLocalized(summary.pendingClaimsAmount, locale),
          })}
        </div>
      ) : null}

      {leases.length > 1 ? (
        <div className="space-y-2 border border-line bg-white p-4 shadow-2xs">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("leasesTitle")}</h3>
          <div className="divide-y divide-line border border-line">
            {leases.map((lease) => (
              <div key={lease.leaseId} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs">
                <Link
                  href={`/renter/payments?leaseId=${encodeURIComponent(lease.leaseId)}`}
                  className="font-semibold text-ink hover:underline"
                >
                  {lease.propertyTitle} ({lease.status})
                </Link>
                <span className="text-body">
                  {t("leasePaid")}: <strong>{formatRwfLocalized(lease.totalPaid, locale)}</strong> ·{" "}
                  {t("leaseRemaining")}: <strong>{formatRwfLocalized(lease.outstandingBalance, locale)}</strong>
                  {lease.overdueBalance > 0 ? ` · ${t("leaseOverdue")}: ${formatRwfLocalized(lease.overdueBalance, locale)}` : ""}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
