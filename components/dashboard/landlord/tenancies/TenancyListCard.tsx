import Link from "next/link";
import { ArrowRight, FileText, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LandlordLeaseDto } from "@/api/landlord-leases.api";
import { PropertyCover } from "@/components/dashboard/landlord/properties/PropertyCover";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { cn } from "@/lib/utils";
import { formatLeasePropertyLocation } from "@/utils/landlord-tenancies";
import type { ViewMode } from "@/utils/portfolio-layout";
import { TenancyLeaseBadge } from "./TenancyLeaseBadge";

interface TenancyListCardProps {
  lease: LandlordLeaseDto;
  viewMode?: ViewMode;
}

export function TenancyListCard({ lease, viewMode = "grid" }: TenancyListCardProps) {
  const t = useTranslations("landlord.tenancies.portfolio");
  const tAgr = useTranslations("landlord.tenancies.agreement");
  const locale = useLocale() as AppLocale;
  const isList = viewMode === "list";
  const coverImage = lease.property.property_photos?.[0];
  const location = formatLeasePropertyLocation(lease.property);
  const unitLabel = lease.unit?.displayName ? t("unitHeading", { unit: lease.unit.displayName }) : null;
  const propertyHref = `/landlord/tenancies?property=${encodeURIComponent(lease.propertyId)}`;

  return (
    <article className={cn("flex overflow-hidden border border-line bg-white shadow-2xs", isList ? "flex-col md:flex-row" : "flex-col justify-between")}>
      <div className={cn("relative shrink-0 bg-surface", isList ? "h-36 w-full border-b border-line md:h-auto md:w-52 md:border-b-0 md:border-r" : "h-36 w-full border-b border-line")}>
        <PropertyCover key={coverImage ?? lease.id} src={coverImage} className="h-full w-full" />
      </div>

      <div className={cn("flex min-w-0 flex-1 flex-col justify-between", isList && "md:flex-row md:items-center")}>
        <div className={cn("min-w-0 flex-1 p-5", isList && "md:py-4")}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              {unitLabel && (
                <Link href={propertyHref} className="block truncate text-[12.5px] font-semibold uppercase tracking-wider text-faint hover:text-brand hover:underline">
                  {lease.property.title}
                </Link>
              )}
              <h2 className="mt-0.5 truncate text-base font-bold text-ink">
                <Link href={propertyHref} className="hover:text-brand hover:underline">
                  {unitLabel ?? lease.property.title}
                </Link>
              </h2>
              {location && (
                <p className="mt-1 inline-flex items-center gap-1 text-sm text-body">
                  <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-faint" />
                  <span className="truncate">{location}</span>
                </p>
              )}
            </div>
            <TenancyLeaseBadge status={lease.status} />
          </div>

          <div className={cn("mt-4 border-t border-line pt-4", isList && "md:mt-3 md:flex md:flex-wrap md:items-center md:gap-x-6 md:gap-y-1 md:pt-3")}>
            <div className="flex items-center justify-between gap-3 md:justify-start">
              <span className="truncate text-sm font-bold text-ink">{lease.renter.name}</span>
              {lease.renter.phoneNumber && <span className="shrink-0 text-sm text-body">{lease.renter.phoneNumber}</span>}
            </div>
            <p className={cn("mt-1.5 text-sm text-body", isList && "md:mt-0")}>
              {t("startedLabel")} <strong className="font-semibold text-ink">{formatDateLocalized(lease.startDate, locale)}</strong>
            </p>
            {lease.agreement && (
              <Link
                href={`/landlord/agreements/${encodeURIComponent(lease.agreement.id)}`}
                className={cn("mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline", isList && "md:mt-0")}
              >
                <FileText aria-hidden="true" className="size-3.5 shrink-0" />
                <span>
                  {lease.agreement.referenceNumber} · {tAgr(`statuses.${lease.agreement.status}`)}
                </span>
              </Link>
            )}
          </div>
        </div>

        <div className={cn("flex items-center justify-between gap-4 border-t border-line bg-surface/40 px-5 py-3.5", isList && "md:w-52 md:shrink-0 md:flex-col md:items-end md:justify-center md:gap-2.5 md:self-stretch md:border-l md:border-t-0")}>
          <div className={isList ? "md:text-right" : undefined}>
            <span className="block text-[12.5px] font-medium text-faint">{t("monthlyRentLabel")}</span>
            <span className="block font-ibm text-base font-bold text-brand">{formatRwfLocalized(lease.monthlyRent, locale)}</span>
          </div>
          <Link href={`/landlord/tenancies/${encodeURIComponent(lease.id)}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline">
            <span>{t("manageTenancy")}</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
