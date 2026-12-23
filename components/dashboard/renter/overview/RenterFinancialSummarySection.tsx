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
  const dueNowBalance = summary.dueNowBalance ?? 0;
  const outstandingDueBalance =
    summary.outstandingDueBalance ?? summary.overdueBalance + dueNowBalance;
  const futureUpcomingBalance = summary.futureUpcomingBalance ?? 0;

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-2.5 border border-line bg-white px-5 py-6 shadow-2xs sm:px-6">
          <span className="text-[13px] font-semibold uppercase tracking-wide text-faint">{t("totalPaid")}</span>
          <p className="font-ibm text-xl font-bold tabular-nums text-success">{formatRwfLocalized(summary.totalCollected, locale)}</p>
          <p className="text-sm leading-relaxed text-body">{t("totalPaidHelper", { paid: summary.obligations.paid, partial: summary.obligations.partiallyPaid })}</p>
        </div>
        <div className="flex flex-col gap-2.5 border border-line bg-white px-5 py-6 shadow-2xs sm:px-6">
          <span className="text-[13px] font-semibold uppercase tracking-wide text-faint">{t("outstandingBalance")}</span>
          <p className="font-ibm text-xl font-bold tabular-nums text-ink">{formatRwfLocalized(outstandingDueBalance, locale)}</p>
          <p className="text-sm leading-relaxed text-body">{t("outstandingHelper")}</p>
        </div>
        <div className="flex flex-col gap-2.5 border border-line bg-white px-5 py-6 shadow-2xs sm:px-6">
          <span className="text-[13px] font-semibold uppercase tracking-wide text-faint">{t("overdueBalance")}</span>
          <p className="font-ibm text-xl font-bold tabular-nums text-danger">{formatRwfLocalized(summary.overdueBalance, locale)}</p>
          <p className="text-sm leading-relaxed text-body">{t("overdueHelper")}</p>
        </div>
        <div className="flex flex-col gap-2.5 border border-line bg-white px-5 py-6 shadow-2xs sm:px-6">
          <span className="text-[13px] font-semibold uppercase tracking-wide text-faint">{t("dueNowBalance")}</span>
          <p className="font-ibm text-xl font-bold tabular-nums text-brand">{formatRwfLocalized(dueNowBalance, locale)}</p>
          <p className="text-sm leading-relaxed text-body">{t("dueNowHelper")}</p>
        </div>
      </div>

      {outstandingDueBalance === 0 ? (
        <div className="border border-line bg-white p-3 text-sm text-body">
          {t("allCaughtUp")}
        </div>
      ) : null}

      {futureUpcomingBalance > 0 ? (
        <p className="text-sm text-faint">
          {t("upcomingNote", {
            amount: formatRwfLocalized(futureUpcomingBalance, locale),
          })}
        </p>
      ) : null}

      {summary.pendingClaimsCount > 0 ? (
        <div className="border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          {t("pendingClaimsBanner", {
            count: summary.pendingClaimsCount,
            amount: formatRwfLocalized(summary.pendingClaimsAmount, locale),
          })}
        </div>
      ) : null}

      {leases.length > 1 ? (
        <div className="space-y-2 border border-line bg-white p-4 shadow-2xs">
          <h3 className="text-[13px] font-semibold uppercase tracking-wider text-faint">{t("leasesTitle")}</h3>
          <div className="divide-y divide-line border border-line">
            {leases.map((lease) => {
              const leaseDue = lease.outstandingDueBalance ?? lease.overdueBalance + (lease.dueNowBalance ?? 0);
              return (
                <div key={lease.leaseId} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                  <Link
                    href={`/renter/payments?leaseId=${encodeURIComponent(lease.leaseId)}`}
                    className="font-semibold text-ink hover:underline"
                  >
                    {lease.propertyTitle} ({lease.status})
                  </Link>
                  <span className="text-body">
                    {t("leasePaid")}: <strong>{formatRwfLocalized(lease.totalPaid, locale)}</strong> ·{" "}
                    {t("leaseRemaining")}: <strong>{formatRwfLocalized(leaseDue, locale)}</strong>
                    {lease.overdueBalance > 0 ? ` · ${t("leaseOverdue")}: ${formatRwfLocalized(lease.overdueBalance, locale)}` : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}
