import Link from "next/link";
import { ArrowRight, UserPlus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LandlordLeaseDto } from "@/api/landlord-leases.api";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import { PropertyCover } from "@/components/dashboard/landlord/properties/PropertyCover";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { cn } from "@/lib/utils";
import type { UnitLeaseSummaryRow } from "@/utils/landlord-tenancies";
import type { ViewMode } from "@/utils/portfolio-layout";
import { TenancyLeaseBadge } from "../TenancyLeaseBadge";

interface PropertyUnitCardProps {
  row: UnitLeaseSummaryRow<PropertyUnitDto, LandlordLeaseDto>;
  propertyId: string;
  isHighlighted?: boolean;
  viewMode?: ViewMode;
}

export function PropertyUnitCard({
  row,
  propertyId,
  isHighlighted = false,
  viewMode = "grid",
}: PropertyUnitCardProps) {
  const t = useTranslations("landlord.tenancies.propertyView");
  const tBadges = useTranslations("landlord.tenancies.badges");
  const locale = useLocale() as AppLocale;
  const { unit, activeLease, historicalCount } = row;
  const isList = viewMode === "list";
  const unitName = unit.displayName?.trim() || unit.id.slice(0, 8);
  const rentAmount = activeLease?.monthlyRent ?? unit.monthlyRent ?? 0;
  const specs = [
    unit.floor,
    unit.bedrooms !== null ? t("bedSpec", { count: unit.bedrooms }) : null,
    unit.bathrooms !== null ? t("bathSpec", { count: unit.bathrooms }) : null,
  ].filter(Boolean).join(" · ");

  return (
    <article className={cn("flex overflow-hidden border bg-white shadow-2xs", isHighlighted ? "border-brand ring-1 ring-brand/30" : "border-line", isList ? "flex-col md:flex-row" : "flex-col justify-between")}>
      <div className={cn("relative shrink-0 bg-surface", isList ? "h-36 w-full border-b border-line md:h-auto md:w-44 md:border-b-0 md:border-r" : "h-36 w-full border-b border-line")}>
        <PropertyCover key={unit.photos?.[0] ?? unit.id} src={unit.photos?.[0]} className="h-full w-full" />
      </div>

      <div className={cn("flex min-w-0 flex-1 flex-col justify-between", isList && "md:flex-row md:items-center")}>
        <div className="min-w-0 flex-1 space-y-3 p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold text-ink">{t("unitTitlePrefix", { unit: unitName })}</h3>
              {specs && <p className="mt-0.5 text-xs text-body">{specs}</p>}
            </div>
            {activeLease ? (
              <TenancyLeaseBadge status={activeLease.status} />
            ) : (
              <StatusBadge label={unit.isActive ? tBadges("Vacant") : t("unitInactive")} tone={unit.isActive ? "warning" : "neutral"} />
            )}
          </div>

          {activeLease ? (
            <div className="space-y-1 border-t border-line pt-3 text-xs text-body">
              <p className="truncate text-sm font-semibold text-ink">{activeLease.renter.name}</p>
              <p>{t("sinceLabel")} <strong className="text-ink">{formatDateLocalized(activeLease.startDate, locale)}</strong></p>
            </div>
          ) : (
            <p className="border-t border-line pt-3 text-xs text-body">
              {unit.isActive ? t("availableForLeaseNote") : t("unitInactiveNote")}
              {historicalCount > 0 ? ` · ${t("pastLeasesCount", { count: historicalCount })}` : ""}
            </p>
          )}
        </div>

        <div className={cn("flex items-center justify-between gap-3 border-t border-line bg-surface/40 px-4 py-3", isList && "md:w-48 md:shrink-0 md:flex-col md:items-end md:justify-center md:self-stretch md:border-l md:border-t-0")}>
          <div className={isList ? "md:text-right" : undefined}>
            <span className="block text-[12px] text-faint">{activeLease ? t("monthlyRentLabel") : t("askingRentLabel")}</span>
            <span className="block font-ibm text-sm font-bold text-brand">{rentAmount > 0 ? formatRwfLocalized(rentAmount, locale) : "—"}</span>
          </div>
          {activeLease ? (
            <Link href={`/landlord/tenancies/${encodeURIComponent(activeLease.id)}?fromProperty=${encodeURIComponent(propertyId)}`} className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
              <span>{t("manageLease")}</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          ) : unit.isActive ? (
            <Link href="/landlord/renters/add" className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
              <UserPlus aria-hidden="true" className="size-3.5" />
              <span>{t("assignRenter")}</span>
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}
