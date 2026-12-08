import Link from "next/link";
import { ArrowRight, FileText, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LandlordLeaseDto } from "@/api/landlord-leases.api";
import { PropertyCover } from "@/components/dashboard/landlord/properties/PropertyCover";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { formatLeasePropertyLocation } from "@/utils/landlord-tenancies";
import { TenancyLeaseBadge } from "./TenancyLeaseBadge";

interface TenancyListCardProps {
  lease: LandlordLeaseDto;
}

export function TenancyListCard({ lease }: TenancyListCardProps) {
  const t = useTranslations("landlord.tenancies.portfolio");
  const tAgr = useTranslations("landlord.tenancies.agreement");
  const locale = useLocale() as AppLocale;
  const coverImage = lease.property.property_photos?.[0];
  const location = formatLeasePropertyLocation(lease.property);
  const unitLabel = lease.unit?.displayName ? t("unitHeading", { unit: lease.unit.displayName }) : null;
  const propertyHref = `/landlord/tenancies?property=${encodeURIComponent(lease.propertyId)}`;

  return (
    <article className="flex flex-col overflow-hidden border border-line bg-white shadow-2xs md:flex-row">
      <div className="relative h-36 w-full shrink-0 border-b border-line bg-surface md:h-auto md:w-52 md:border-b-0 md:border-r">
        <PropertyCover key={coverImage ?? lease.id} src={coverImage} className="h-full w-full" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between md:flex-row md:items-center">
        <div className="min-w-0 flex-1 p-5 md:py-4">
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

          <div className="mt-4 border-t border-line pt-4 md:mt-3 md:flex md:flex-wrap md:items-center md:gap-x-6 md:gap-y-1 md:pt-3">
            <div className="flex items-center justify-between gap-3 md:justify-start">
              <span className="truncate text-sm font-bold text-ink">{lease.renter.name}</span>
              {lease.renter.phoneNumber && <span className="shrink-0 text-sm text-body">{lease.renter.phoneNumber}</span>}
            </div>
            <p className="mt-1.5 text-sm text-body md:mt-0">
              {t("startedLabel")} <strong className="font-semibold text-ink">{formatDateLocalized(lease.startDate, locale)}</strong>
            </p>
            {lease.agreement && (
              <Link
                href={`/landlord/agreements/${encodeURIComponent(lease.agreement.id)}`}
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline md:mt-0"
              >
                <FileText aria-hidden="true" className="size-3.5 shrink-0" />
                <span>
                  {lease.agreement.referenceNumber} · {tAgr(`statuses.${lease.agreement.status}`)}
                </span>
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line bg-surface/40 px-5 py-3.5 md:w-52 md:shrink-0 md:flex-col md:items-end md:justify-center md:gap-2.5 md:self-stretch md:border-l md:border-t-0">
          <div className="md:text-right">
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
