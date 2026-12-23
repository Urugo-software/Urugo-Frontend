import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Card, CardContent } from "@/components/ui/card";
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

  const cards = [
    {
      label: t("totalPaid"),
      value: formatRwfLocalized(summary.totalCollected, locale),
      helper: t("totalPaidHelper", {
        paid: summary.obligations.paid,
        partial: summary.obligations.partiallyPaid,
      }),
      tone: "text-success",
    },
    {
      label: t("outstandingBalance"),
      value: formatRwfLocalized(outstandingDueBalance, locale),
      helper: t("outstandingHelper"),
      tone: "text-ink",
    },
    {
      label: t("overdueBalance"),
      value: formatRwfLocalized(summary.overdueBalance, locale),
      helper: t("overdueHelper"),
      tone: "text-danger",
    },
    {
      label: t("dueNowBalance"),
      value: formatRwfLocalized(dueNowBalance, locale),
      helper: t("dueNowHelper"),
      tone: "text-brand",
    },
  ];

  return (
    <section className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((item) => (
          <Card key={item.label} className="rounded-none border-line bg-white py-0 shadow-2xs">
            <CardContent className="space-y-1.5 px-4 py-4">
              <span className="block text-[12px] font-semibold uppercase tracking-wide text-faint">
                {item.label}
              </span>
              <p className={`font-ibm text-xl font-bold tabular-nums ${item.tone}`}>
                {item.value}
              </p>
              <p className="text-[13px] leading-snug text-body">{item.helper}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {summary.pendingClaimsCount > 0 ? (
        <div className="border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900">
          {t("pendingClaimsBanner", {
            count: summary.pendingClaimsCount,
            amount: formatRwfLocalized(summary.pendingClaimsAmount, locale),
          })}
        </div>
      ) : null}

      {leases.length > 1 ? (
        <Card className="rounded-none border-line bg-white py-0 shadow-2xs">
          <CardContent className="space-y-2 p-4">
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-faint">
              {t("leasesTitle")}
            </h3>
            <div className="divide-y divide-line border border-line">
              {leases.map((lease) => {
                const leaseDue =
                  lease.outstandingDueBalance ?? lease.overdueBalance + (lease.dueNowBalance ?? 0);
                return (
                  <div
                    key={lease.leaseId}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-sm"
                  >
                    <Link
                      href={`/renter/payments?leaseId=${encodeURIComponent(lease.leaseId)}`}
                      className="font-semibold text-ink hover:underline"
                    >
                      {lease.propertyTitle} ({lease.status})
                    </Link>
                    <span className="text-body">
                      {t("leasePaid")}: <strong>{formatRwfLocalized(lease.totalPaid, locale)}</strong> ·{" "}
                      {t("leaseRemaining")}: <strong>{formatRwfLocalized(leaseDue, locale)}</strong>
                      {lease.overdueBalance > 0
                        ? ` · ${t("leaseOverdue")}: ${formatRwfLocalized(lease.overdueBalance, locale)}`
                        : ""}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </section>
  );
}
