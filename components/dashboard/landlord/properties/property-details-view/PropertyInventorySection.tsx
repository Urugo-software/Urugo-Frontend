import { useTranslations } from "next-intl";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import type { LandlordPropertyItem, LandlordServiceMode } from "@/types/landlord";
import { PropertyUnitsPanel } from "../PropertyUnitsPanel";

interface PropertyInventorySectionProps {
  property: LandlordPropertyItem;
  serviceMode: LandlordServiceMode;
  units: PropertyUnitDto[];
  unitsLoading: boolean;
  unitsError: boolean;
}

export function PropertyInventorySection({
  property,
  serviceMode,
  units,
  unitsLoading,
  unitsError,
}: PropertyInventorySectionProps) {
  const t = useTranslations("landlord.properties.details");

  const available = units.filter((unit) => {
    const today = new Date().toISOString().slice(0, 10);
    const leaseStatuses = new Set(["PENDING", "ACTIVE", "GRACE_PERIOD"]);
    return (
      unit.isActive &&
      unit.isPublished &&
      Boolean(unit.availableFrom && unit.availableFrom.slice(0, 10) <= today) &&
      !(unit.leases ?? []).some((lease) => leaseStatuses.has(lease.status))
    );
  }).length;

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div>
        <h3 className="text-lg font-bold text-ink">{t("inventoryHeading")}</h3>
        <p className="mt-1 text-sm text-body">
          {t("inventorySummary", {
            declared: property.declaredUnitCount ?? 0,
            configured: units.length,
            available,
          })}
        </p>
        <p className="mt-1 text-xs font-medium text-faint">
          {property.unitListingMode === "SIMILAR"
            ? t("similarListingMode")
            : t("differentListingMode")}
        </p>
      </div>
      {unitsError && (
        <p role="alert" className="text-sm text-rose-700">
          {t("unitsLoadError")}
        </p>
      )}
      <PropertyUnitsPanel
        propertyId={property.id}
        serviceMode={serviceMode}
        parent={{
          title: property.name,
          address: property.address,
          city: property.city,
          district: property.district,
          defaults: {
            unitType: property.type,
            bedrooms: property.bedrooms ?? null,
            bathrooms: property.bathrooms ?? null,
            monthlyRent: property.expectedMonthlyRentRwf ?? null,
            amenities: property.amenities ?? [],
            description: property.description ?? null,
            highlights: property.highlights ?? [],
          },
        }}
        unitListingMode={property.unitListingMode ?? null}
        parentStatus={property.status ?? "DRAFT"}
        parentIsActive={property.isActive ?? false}
        parentPhotoCount={property.gallery?.length ?? 0}
        units={units}
        isPending={unitsLoading}
        isError={unitsError}
      />
    </section>
  );
}
