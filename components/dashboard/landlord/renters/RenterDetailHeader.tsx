"use client";

import { Phone, ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";
import { UserAvatar } from "@/components/shared/UserAvatar";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { LandlordRenterView } from "@/types/landlord-renter";
import { summarizeRenterTenancies } from "@/utils/renter-tenancy";

interface RenterDetailHeaderProps {
  renter: LandlordRenterView;
}

export function RenterDetailHeader({ renter }: RenterDetailHeaderProps) {
  const t = useTranslations("landlord.renters.detail");
  const locale = useLocale() as AppLocale;
  const summary = summarizeRenterTenancies(renter.leases);

  const relationship: { label: string; tone: StatusTone } =
    summary.activeCount > 0
      ? { label: t("relationshipActiveTenancy"), tone: "success" }
      : summary.pendingLeases.length > 0
        ? { label: t("relationshipPendingTenancy"), tone: "warning" }
        : summary.historicalLeases.length > 0
          ? { label: t("relationshipHistorical"), tone: "neutral" }
          : renter.associationStatus === "ACTIVE"
            ? { label: t("relationshipAssociated"), tone: "info" }
            : { label: t("relationshipHistorical"), tone: "neutral" };

  return (
    <section className="space-y-5 border border-line bg-white p-6 shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex min-w-0 items-center gap-4">
          <UserAvatar
            src={renter.avatar}
            name={renter.name}
            className="size-16 sm:size-20"
          />

          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="text-xl font-bold text-ink sm:text-2xl">
                {renter.name}
              </h1>
              {renter.emailVerified && (
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-success">
                  <ShieldCheck aria-hidden="true" className="size-4" />
                  {t("emailVerified")}
                </span>
              )}
            </div>

            <p className="inline-flex items-center gap-1.5 text-sm text-body">
              <Phone aria-hidden="true" className="size-4 text-faint" />
              <span>{renter.phone || t("noPhone")}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div>
            <span className="block text-[12.5px] font-semibold uppercase tracking-wider text-faint">
              {t("activeTenanciesLabel")}
            </span>
            <span className="mt-1 block font-ibm text-base font-bold text-brand">
              {summary.activeCount}
            </span>
          </div>
          <div>
            <span className="block text-[12.5px] font-semibold uppercase tracking-wider text-faint">
              {t("monthlyRentLabel")}
            </span>
            <span className="mt-1 block font-ibm text-base font-bold text-brand">
              {summary.activeCount > 0
                ? formatRwfLocalized(summary.totalActiveMonthlyRent, locale)
                : "—"}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-line pt-4 text-sm text-body">
        <div className="inline-flex items-center gap-1.5">
          <span>{t("relationshipLabel")}</span>
          <StatusBadge label={relationship.label} tone={relationship.tone} />
        </div>
        <div>
          {t("associationLabel")}{" "}
          <strong className="font-semibold text-ink">
            {renter.associationStatus === "ACTIVE"
              ? t("associationActive")
              : renter.associationStatus === "ENDED"
                ? t("associationEnded")
                : t("associationNone")}
          </strong>
        </div>
        <div>
          {t("pastTenanciesLabel")}{" "}
          <strong className="font-semibold text-ink">
            {summary.historicalLeases.length}
          </strong>
        </div>
      </div>
    </section>
  );
}
