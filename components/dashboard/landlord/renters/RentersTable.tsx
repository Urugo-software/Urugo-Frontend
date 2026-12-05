"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { LandlordRenterView } from "@/types/landlord-renter";
import {
  summarizeRenterTenancies,
  type RenterTenancySummary,
} from "@/utils/renter-tenancy";

interface RentersTableProps {
  renters: LandlordRenterView[];
  emptyAction?: React.ReactNode;
}

function tenancyBadge(
  summary: RenterTenancySummary,
  t: ReturnType<typeof useTranslations<"landlord.renters.list">>,
): { label: string; tone: StatusTone } {
  if (summary.activeCount > 0) {
    return {
      label: t("activeTenancies", { count: summary.activeCount }),
      tone: "success",
    };
  }
  if (summary.pendingLeases.length > 0) {
    return {
      label: t("pendingTenancies", { count: summary.pendingLeases.length }),
      tone: "warning",
    };
  }
  if (summary.historicalLeases.length > 0) {
    return { label: t("historicalOnly"), tone: "neutral" };
  }
  return { label: t("associatedNoLease"), tone: "info" };
}

export function RentersTable({ renters, emptyAction }: RentersTableProps) {
  const t = useTranslations("landlord.renters.list");
  const locale = useLocale() as AppLocale;

  if (renters.length === 0) {
    return (
      <EmptyStateBox
        icon={Users}
        title={t("emptyTitle")}
        description={t("emptyDesc")}
        action={emptyAction}
      />
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto border border-line bg-white shadow-2xs md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-surface/60 text-xs font-semibold uppercase tracking-wider text-faint">
              <th scope="col" className="px-4 py-3.5">{t("colRenter")}</th>
              <th scope="col" className="px-4 py-3.5">{t("colPropertyUnit")}</th>
              <th scope="col" className="px-4 py-3.5">{t("colTenancy")}</th>
              <th scope="col" className="px-4 py-3.5">{t("colMonthlyRent")}</th>
              <th scope="col" className="px-4 py-3.5">{t("colLeasePeriod")}</th>
              <th scope="col" className="px-4 py-3.5 text-right">{t("colActions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {renters.map((renter) => {
              const summary = summarizeRenterTenancies(renter.leases);
              const badge = tenancyBadge(summary, t);
              const primaryLease = summary.primaryLease;

              return (
                <tr
                  key={renter.id}
                  className="transition-colors hover:bg-surface/40"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5 font-semibold text-ink">
                      <span>{renter.name}</span>
                      {renter.emailVerified && (
                        <ShieldCheck
                          aria-label={t("emailVerifiedAria")}
                          className="size-4 shrink-0 text-emerald-600"
                        />
                      )}
                    </div>
                    <p className="text-xs text-faint">
                      {renter.phone || t("noPhone")}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    {primaryLease ? (
                      <>
                        <p className="font-medium text-ink">
                          {primaryLease.propertyTitle}
                        </p>
                        <p className="text-xs text-faint">
                          {primaryLease.unitName
                            ? t("unitLabel", { unit: primaryLease.unitName })
                            : primaryLease.unitId
                              ? t("unitUnnamed")
                              : t("noUnit")}
                        </p>
                        {summary.activeCount > 1 && (
                          <p className="text-xs font-semibold text-brand-blue">
                            {t("moreActive", { count: summary.activeCount - 1 })}
                          </p>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-faint">{t("noLeaseYet")}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge label={badge.label} tone={badge.tone} />
                  </td>
                  <td className="px-4 py-3.5 font-ibm font-semibold text-ink whitespace-nowrap">
                    {summary.activeCount > 0
                      ? formatRwfLocalized(summary.totalActiveMonthlyRent, locale)
                      : "—"}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-body whitespace-nowrap">
                    {primaryLease ? (
                      <>
                        <p>{formatDateLocalized(primaryLease.startDate, locale)}</p>
                        <p className="text-faint">
                          {primaryLease.endDate
                            ? t("endsDate", {
                                date: formatDateLocalized(
                                  primaryLease.endDate,
                                  locale,
                                ),
                              })
                            : t("openEnded")}
                        </p>
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <Link
                      href={`/landlord/renters/${renter.id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline"
                    >
                      <span>{t("view")}</span>
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {renters.map((renter) => {
          const summary = summarizeRenterTenancies(renter.leases);
          const badge = tenancyBadge(summary, t);
          const primaryLease = summary.primaryLease;

          return (
            <Link
              key={renter.id}
              href={`/landlord/renters/${renter.id}`}
              className="block space-y-3 border border-line bg-white p-4 shadow-2xs transition-colors hover:border-ink/30"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold text-ink">
                      {renter.name}
                    </span>
                    {renter.emailVerified && (
                      <ShieldCheck
                        aria-label={t("emailVerifiedAria")}
                        className="size-4 shrink-0 text-emerald-600"
                      />
                    )}
                  </div>
                  <p className="truncate text-xs text-faint">
                    {primaryLease
                      ? `${primaryLease.propertyTitle} · ${
                          primaryLease.unitName
                            ? t("unitLabel", { unit: primaryLease.unitName })
                            : primaryLease.unitId
                              ? t("unitUnnamed")
                              : t("noUnit")
                        }`
                      : t("noLeaseYet")}
                  </p>
                  {summary.activeCount > 1 && (
                    <p className="mt-1 text-xs font-semibold text-brand-blue">
                      {t("moreActive", { count: summary.activeCount - 1 })}
                    </p>
                  )}
                </div>
                <StatusBadge label={badge.label} tone={badge.tone} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 text-xs">
                <span className="font-ibm font-bold text-ink">
                  {summary.activeCount > 0
                    ? formatRwfLocalized(summary.totalActiveMonthlyRent, locale)
                    : "—"}
                </span>
                <span className="text-faint">{renter.phone || t("noPhone")}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </>
  );
}
