import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { LandlordLeaseDto } from "@/api/landlord-leases.api";
import { PropertyCover } from "@/components/dashboard/landlord/properties/PropertyCover";
import { UserAvatar } from "@/components/shared/UserAvatar";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { formatLeasePropertyLocation } from "@/utils/landlord-tenancies";
import { TenancyLeaseBadge } from "./TenancyLeaseBadge";

interface TenancyHeaderProps {
  lease: LandlordLeaseDto;
}

export function TenancyHeader({ lease }: TenancyHeaderProps) {
  const t = useTranslations("landlord.tenancies.detail");
  const locale = useLocale() as AppLocale;
  const coverImage = lease.property.property_photos?.[0];
  const location = formatLeasePropertyLocation(lease.property);

  return (
    <section className="flex flex-col overflow-hidden border border-line bg-white shadow-2xs sm:flex-row">
      <div className="relative h-44 w-full shrink-0 border-b border-line bg-surface sm:h-auto sm:w-52 sm:border-b-0 sm:border-r">
        <PropertyCover key={coverImage ?? lease.id} src={coverImage} className="h-full w-full" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-faint">
              {t("tenancyDetailsEyebrow")}
            </span>
            <TenancyLeaseBadge status={lease.status} />
          </div>

          <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            <Link
              href={`/landlord/tenancies?property=${encodeURIComponent(lease.propertyId)}`}
              className="hover:text-brand hover:underline"
            >
              {lease.property.title}
            </Link>
            {lease.unit?.displayName ? (
              <span className="font-normal text-body">
                {" "}
                · {t("unitLabel", { unit: lease.unit.displayName })}
              </span>
            ) : null}
          </h1>

          {location && (
            <p className="inline-flex items-center gap-1.5 text-sm text-body">
              <MapPin aria-hidden="true" className="size-4 shrink-0 text-faint" />
              <span>{location}</span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
          <div className="flex min-w-0 items-center gap-3">
            <UserAvatar src={lease.renter.image} name={lease.renter.name} className="size-10" />
            <div className="min-w-0 text-xs text-body">
              <p className="truncate text-sm font-bold text-ink">{lease.renter.name}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                {lease.renter.phoneNumber && (
                  <span className="inline-flex items-center gap-1">
                    <Phone aria-hidden="true" className="size-3 text-faint" />
                    {lease.renter.phoneNumber}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Mail aria-hidden="true" className="size-3 text-faint" />
                  {lease.renter.email}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div>
              <span className="block text-xs text-faint">{t("leaseStarted")}</span>
              <span className="text-sm font-bold text-ink">
                {formatDateLocalized(lease.startDate, locale)}
              </span>
            </div>
            <div>
              <span className="block text-xs text-faint">{t("monthlyRent")}</span>
              <span className="font-ibm text-base font-bold text-brand">
                {formatRwfLocalized(lease.monthlyRent, locale)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
