import { Bath, BedDouble, Eye, MapPin } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { LandlordPropertyItem, ListingStatus } from "@/types/landlord";
import { LISTING_TONE, SEED_PROPERTY_IDS } from "./constants";
import { PropertyAmenities } from "./PropertyAmenities";

interface PropertyInfoPanelProps {
  property: LandlordPropertyItem;
  listingStatus: ListingStatus;
  listingStatusLabel: string;
  rent?: number;
}

export function PropertyInfoPanel({
  property,
  listingStatus,
  listingStatusLabel,
  rent,
}: PropertyInfoPanelProps) {
  const t = useTranslations("landlord.properties.details");
  const tTypes = useTranslations("landlord.properties.types");
  const tSeed = useTranslations("landlord.seed.properties");
  const locale = useLocale() as AppLocale;
  return (
    <div className="space-y-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-faint">
              {tTypes(property.type)} ·{" "}
              {property.hasUnits ? t("multiUnitLabel") : t("standaloneLabel")}
            </span>
            <span aria-hidden="true" className="text-line">
              &middot;
            </span>
            <StatusBadge
              label={listingStatusLabel}
              tone={LISTING_TONE[listingStatus]}
            />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-ink">
            {property.name}
          </h2>
          <p className="inline-flex items-center gap-1.5 text-sm text-body">
            <MapPin aria-hidden="true" className="size-4 text-faint" />
            <span>{property.location}</span>
          </p>
        </div>

        {rent !== undefined && (
          <div className="border border-line bg-surface/60 px-4 py-2.5 text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-faint">
              {property.hasUnits ? t("expectedMonthly") : t("monthlyRent")}
            </p>
            <p className="font-ibm text-lg font-bold text-ink">
              {formatRwfLocalized(rent, locale)}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-4 border-y border-line py-3 text-xs font-medium text-body">
        {property.bedrooms !== undefined && (
          <span className="inline-flex items-center gap-1.5">
            <BedDouble aria-hidden="true" className="size-4 text-faint" />
            {t("bedroomsCount", { count: property.bedrooms })}
          </span>
        )}
        {property.bathrooms !== undefined && (
          <span className="inline-flex items-center gap-1.5">
            <Bath aria-hidden="true" className="size-4 text-faint" />
            {t("bathroomsCount", { count: property.bathrooms })}
          </span>
        )}
        {property.securityDepositRwf !== undefined && (
          <span>
            {t("depositLabel")}{" "}
            <strong>
              {formatRwfLocalized(property.securityDepositRwf, locale)}
            </strong>
          </span>
        )}
        {property.availableFrom && (
          <span>
            {t("availableFromLabel")} <strong>{property.availableFrom}</strong>
          </span>
        )}
        <span className="inline-flex items-center gap-1.5">
          <Eye aria-hidden="true" className="size-4 text-faint" />
          {t("listingViews", { count: property.viewsCount ?? 0 })}
        </span>
      </div>

      {property.description && (
        <div className="space-y-1.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">
            {t("descriptionHeading")}
          </h3>
          <p className="text-sm leading-relaxed text-body">
            {SEED_PROPERTY_IDS.has(property.id)
              ? tSeed(`${property.id}.description`)
              : property.description}
          </p>
        </div>
      )}

      {property.amenities && property.amenities.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">
            {t("amenitiesHeading")}
          </h3>
          <PropertyAmenities amenities={property.amenities} />
        </div>
      )}
    </div>
  );
}
