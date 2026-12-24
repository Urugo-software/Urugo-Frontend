import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { RenterDashboardStatsDto } from "@/lib/api/renter-payments.api";
import { getNextUpcomingDueDate } from "@/utils/rent-month-selection";

interface Props {
  data: RenterDashboardStatsDto;
}

export function RenterFinancialSummarySection({ data }: Props) {
  const t = useTranslations("renter.overview.financials");
  const locale = useLocale() as AppLocale;
  const { summary, leases } = data;
  const dueNowBalance = summary.dueNowBalance ?? 0;
  const nextUpcoming = getNextUpcomingDueDate(leases);
  const isUpcomingSoon =
    dueNowBalance === 0 && nextUpcoming !== null && nextUpcoming.daysUntil <= 3;

  const dueCard = isUpcomingSoon && nextUpcoming
    ? {
        label: t("upcomingPaymentSoon"),
        value: formatDateLocalized(`${nextUpcoming.dateIso}T00:00:00.000Z`, locale),
        helper: nextUpcoming.daysUntil === 1 ? t("dueTomorrow") : t("dueInDays", { days: nextUpcoming.daysUntil }),
        tone: "text-amber-700",
        surface: "border-amber-200 bg-amber-50/50",
      }
    : {
        label: t("dueNowBalance"),
        value: formatRwfLocalized(dueNowBalance, locale),
        helper: t("dueNowHelper"),
        tone: dueNowBalance > 0 ? "text-amber-700" : "text-ink",
        surface: dueNowBalance > 0 ? "border-amber-200 bg-amber-50/50" : "border-line bg-white",
      };

  const cards = [
    {
      label: t("totalPaid"),
      value: formatRwfLocalized(summary.totalCollected, locale),
      helper: t("totalPaidHelper", { paid: summary.obligations.paid, partial: summary.obligations.partiallyPaid }),
      tone: "text-emerald-700",
      surface: "border-line bg-white",
    },
    {
      label: t("overdueBalance"),
      value: formatRwfLocalized(summary.overdueBalance, locale),
      helper: t("overdueHelper"),
      tone: summary.overdueBalance > 0 ? "text-red-600" : "text-ink",
      surface: "border-line bg-white",
    },
    dueCard,
  ];

  return (
    <section className="space-y-5">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {cards.map((item) => (
          <div key={item.label} className={`flex h-full flex-col justify-between border p-5.5 shadow-2xs sm:p-6 ${item.surface}`}>
            <span className="text-xs font-semibold uppercase leading-snug tracking-wider text-faint">{item.label}</span>
            <div className="mt-4">
              <p className={`text-2xl font-bold tracking-tight ${item.tone}`}>{item.value}</p>
              <p className="mt-3 text-[13px] leading-relaxed tracking-wide text-body">{item.helper}</p>
            </div>
          </div>
        ))}
      </div>

      {summary.pendingClaimsCount > 0 ? (
        <div className="border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {t("pendingClaimsBanner", { count: summary.pendingClaimsCount, amount: formatRwfLocalized(summary.pendingClaimsAmount, locale) })}
        </div>
      ) : null}

      {leases.length > 1 ? (
        <div className="space-y-2 border border-line bg-white p-5 shadow-2xs">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("leasesTitle")}</h3>
          <div className="divide-y divide-line border border-line">
            {leases.map((lease) => {
              const leaseDue = lease.outstandingDueBalance ?? lease.overdueBalance + (lease.dueNowBalance ?? 0);
              return (
                <div key={lease.leaseId} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm">
                  <Link href={`/renter/payments?leaseId=${encodeURIComponent(lease.leaseId)}`} className="font-semibold text-ink hover:underline">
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
