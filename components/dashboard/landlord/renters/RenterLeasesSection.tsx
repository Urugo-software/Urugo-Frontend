"use client";

import { ExternalLink, FileText } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { LandlordRenterLease } from "@/types/landlord-renter";
import {
  summarizeRenterTenancies,
  toSafeHttpUrl,
} from "@/utils/renter-tenancy";

interface RenterLeasesSectionProps {
  leases: LandlordRenterLease[];
}

const statusTone: Record<LandlordRenterLease["status"], StatusTone> = {
  ACTIVE: "success",
  GRACE_PERIOD: "success",
  PENDING: "warning",
  INACTIVE: "neutral",
  EXPIRED: "neutral",
  TERMINATED: "danger",
};

export function RenterLeasesSection({ leases }: RenterLeasesSectionProps) {
  const t = useTranslations("landlord.renters.detail.leases");
  const locale = useLocale() as AppLocale;
  const summary = summarizeRenterTenancies(leases);

  const renderLease = (lease: LandlordRenterLease) => {
    const contractUrl = toSafeHttpUrl(lease.contractUrl);

    return (
      <article
        key={lease.id}
        className="border border-line bg-white p-4 shadow-2xs sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h5 className="text-sm font-bold text-ink">
              {lease.propertyTitle}
            </h5>
            <p className="mt-0.5 text-xs text-faint">
              {lease.unitName
                ? t("unitLabel", { unit: lease.unitName })
                : lease.unitId
                  ? t("unitUnnamed")
                  : t("noUnit")}
            </p>
          </div>
          <StatusBadge
            label={t(`status.${lease.status}`)}
            tone={statusTone[lease.status]}
          />
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-3 sm:grid-cols-4">
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              {t("monthlyRent")}
            </dt>
            <dd className="mt-1 font-ibm text-sm font-bold text-ink">
              {formatRwfLocalized(lease.monthlyRent, locale)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              {t("securityDeposit")}
            </dt>
            <dd className="mt-1 font-ibm text-sm font-bold text-ink">
              {formatRwfLocalized(lease.securityDeposit, locale)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              {t("starts")}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink">
              {formatDateLocalized(lease.startDate, locale)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              {t("ends")}
            </dt>
            <dd className="mt-1 text-sm font-semibold text-ink">
              {lease.endDate
                ? formatDateLocalized(lease.endDate, locale)
                : t("openEnded")}
            </dd>
          </div>
        </dl>

        {contractUrl && (
          <a
            href={contractUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:underline"
          >
            <ExternalLink aria-hidden="true" className="size-3.5" />
            <span>{t("contractLink")}</span>
          </a>
        )}
      </article>
    );
  };

  return (
    <section className="space-y-5 border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">
          {t("heading")}
        </h3>
        <p className="mt-1 text-sm font-semibold text-ink">{t("subtitle")}</p>
      </div>

      {leases.length === 0 ? (
        <EmptyStateBox
          icon={FileText}
          title={t("emptyTitle")}
          description={t("emptyDesc")}
        />
      ) : (
        <div className="space-y-5">
          {summary.activeLeases.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-faint">
                {t("activeHeading")}
              </h4>
              {summary.activeLeases.map(renderLease)}
            </div>
          )}

          {summary.pendingLeases.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-faint">
                {t("pendingHeading")}
              </h4>
              {summary.pendingLeases.map(renderLease)}
            </div>
          )}

          {summary.historicalLeases.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-faint">
                {t("historicalHeading")}
              </h4>
              {summary.historicalLeases.map(renderLease)}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
