"use client";

import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { LandlordRenterView } from "@/types/landlord-renter";
import { summarizeRenterTenancies, type RenterTenancySummary } from "@/utils/renter-tenancy";
import { RenterRowActions } from "./RenterRowActions";

interface RentersMobileListProps {
  renters: LandlordRenterView[];
  busyRenterId?: string | null;
  getBadge: (renter: LandlordRenterView, summary: RenterTenancySummary) => { label: string; tone: StatusTone };
  onRequestRemove?: (renter: LandlordRenterView) => void;
  onRequestCancelRegistration?: (renter: LandlordRenterView) => void;
}

export function RentersMobileList({
  renters,
  busyRenterId = null,
  getBadge,
  onRequestRemove,
  onRequestCancelRegistration,
}: RentersMobileListProps) {
  const t = useTranslations("landlord.renters.list");
  const locale = useLocale() as AppLocale;

  return (
    <div className="space-y-3 md:hidden">
      {renters.map((renter) => {
        const summary = summarizeRenterTenancies(renter.leases);
        const badge = getBadge(renter, summary);
        const primaryLease = summary.primaryLease;

        return (
          <article key={renter.id} className="space-y-3 border border-line bg-white p-4 shadow-2xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <Link href={`/landlord/renters/${renter.id}`} className="truncate text-sm font-bold text-ink hover:text-brand-blue hover:underline">
                    {renter.name}
                  </Link>
                  {renter.emailVerified && <ShieldCheck aria-label={t("emailVerifiedAria")} className="size-4 shrink-0 text-emerald-600" />}
                </div>
                <p className="truncate text-xs text-faint">
                  {primaryLease
                    ? `${primaryLease.propertyTitle} · ${primaryLease.unitName ? t("unitLabel", { unit: primaryLease.unitName }) : primaryLease.unitId ? t("unitUnnamed") : t("noUnit")}`
                    : t("noLeaseYet")}
                </p>
                {summary.activeCount > 1 && <p className="mt-1 text-xs font-semibold text-brand-blue">{t("moreActive", { count: summary.activeCount - 1 })}</p>}
              </div>
              <StatusBadge label={badge.label} tone={badge.tone} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2.5 text-xs">
              <span className="font-ibm font-bold text-ink">
                {summary.activeCount > 0 ? formatRwfLocalized(summary.totalActiveMonthlyRent, locale) : "—"}
              </span>
              <span className="text-faint">{renter.phone || t("noPhone")}</span>
            </div>

            <div className="flex justify-end border-t border-line pt-2.5">
              <RenterRowActions
                renter={renter}
                isBusy={busyRenterId === renter.id}
                onRequestRemove={onRequestRemove}
                onRequestCancelRegistration={onRequestCancelRegistration}
              />
            </div>
          </article>
        );
      })}
    </div>
  );
}
