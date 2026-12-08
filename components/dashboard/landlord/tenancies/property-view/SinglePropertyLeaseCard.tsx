import Link from "next/link";
import { ArrowRight, Phone, ScrollText, UserPlus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LandlordLeaseDto } from "@/api/landlord-leases.api";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { buttonVariants } from "@/components/ui/button";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { cn } from "@/lib/utils";
import { TenancyLeaseBadge } from "../TenancyLeaseBadge";

interface SinglePropertyLeaseCardProps {
  propertyId: string;
  activeLease: LandlordLeaseDto | null;
  historicalLeases: LandlordLeaseDto[];
}

export function SinglePropertyLeaseCard({
  propertyId,
  activeLease,
  historicalLeases,
}: SinglePropertyLeaseCardProps) {
  const t = useTranslations("landlord.tenancies.propertyView");
  const locale = useLocale() as AppLocale;

  return (
    <div className="space-y-4">
      {!activeLease ? (
        <EmptyStateBox
          icon={ScrollText}
          title={t("noActiveLeaseTitle")}
          description={t("noActiveLeaseDesc")}
          action={
            <Link
              href="/landlord/renters/add"
              className={cn(buttonVariants({ variant: "default" }), "rounded-none")}
            >
              <UserPlus aria-hidden="true" className="size-4" />
              <span>{t("addRenter")}</span>
            </Link>
          }
        />
      ) : (
        <div className="flex flex-col justify-between gap-4 border border-line bg-white p-5 shadow-2xs sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-center gap-3.5">
            <UserAvatar src={activeLease.renter.image} name={activeLease.renter.name} className="size-12" />
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-base font-bold text-ink">{activeLease.renter.name}</h3>
                <TenancyLeaseBadge status={activeLease.status} />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-body">
                {activeLease.renter.phoneNumber && (
                  <span className="inline-flex items-center gap-1">
                    <Phone aria-hidden="true" className="size-3.5 text-faint" />
                    {activeLease.renter.phoneNumber}
                  </span>
                )}
                <span>
                  {t("startedLabel")}{" "}
                  <strong className="text-ink">{formatDateLocalized(activeLease.startDate, locale)}</strong>
                </span>
                <span className="font-ibm font-semibold text-brand">
                  {formatRwfLocalized(activeLease.monthlyRent, locale)}
                </span>
              </div>
            </div>
          </div>

          <Link
            href={`/landlord/tenancies/${encodeURIComponent(activeLease.id)}?fromProperty=${encodeURIComponent(propertyId)}`}
            className={cn(buttonVariants({ variant: "default" }), "h-9 shrink-0 rounded-none text-xs font-semibold")}
          >
            <span>{t("manageTenancy")}</span>
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      )}

      {historicalLeases.length > 0 && (
        <div className="space-y-2 border border-line bg-white p-4 shadow-2xs">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-faint">
            {t("pastLeasesHeading", { count: historicalLeases.length })}
          </h4>
          <div className="divide-y divide-line">
            {historicalLeases.map((lease) => (
              <div key={lease.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-ink">{lease.renter.name}</span>
                  <TenancyLeaseBadge status={lease.status} />
                  <span className="text-body">
                    {formatDateLocalized(lease.startDate, locale)}
                    {lease.endDate ? ` — ${formatDateLocalized(lease.endDate, locale)}` : ""}
                  </span>
                </div>
                <Link
                  href={`/landlord/tenancies/${encodeURIComponent(lease.id)}?fromProperty=${encodeURIComponent(propertyId)}`}
                  className="font-semibold text-brand hover:underline"
                >
                  {t("manageLease")}
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
