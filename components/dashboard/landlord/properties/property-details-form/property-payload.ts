import type { LandlordPropertyItem } from "@/types/landlord";
import { toPropertyWritePayload } from "@/mappers/landlord-property.mapper";
import type { LandlordServiceMode } from "@/types/landlord";
import { areAmenityListsEqual } from "@/utils/property-amenities";
import type { PropertyFields } from "./types";

export function parseOptionalNumber(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : undefined;
}

interface BuildPropertyPayloadOptions {
  values: PropertyFields;
  property?: LandlordPropertyItem;
  hasUnits: boolean;
  isNew: boolean;
  isDifferentBuilding: boolean;
  isSimilarBuilding: boolean;
  serviceMode: LandlordServiceMode;
  prepared: { photos: string[]; mediaTokens: string[] };
}

export function buildPropertyPayload({
  values,
  property,
  hasUnits,
  isNew,
  isDifferentBuilding,
  isSimilarBuilding,
  serviceMode,
  prepared,
}: BuildPropertyPayloadOptions) {
  const initialAmenities = property?.amenities ?? [];
  const nextAmenities = isDifferentBuilding ? [] : values.amenities;
  const amenitiesChanged = isNew || !areAmenityListsEqual(nextAmenities, initialAmenities);

  const amenityFlags = {
    hasParking: values.amenities.includes("Parking"),
    hasWifi: values.amenities.includes("WiFi"),
    securityIncluded: values.amenities.includes("24/7 Security"),
  };
  const initialAmenityFlags = {
    hasParking: initialAmenities.includes("Parking"),
    hasWifi: initialAmenities.includes("WiFi"),
    securityIncluded: initialAmenities.includes("24/7 Security"),
  };

  const writeItem: Partial<LandlordPropertyItem> = {
    name: values.name.trim(),
    type: values.type,
    bedrooms: hasUnits
      ? isSimilarBuilding
        ? parseOptionalNumber(values.bedrooms)
        : undefined
      : (parseOptionalNumber(values.bedrooms) ?? 0),
    bathrooms: hasUnits
      ? isSimilarBuilding
        ? parseOptionalNumber(values.bathrooms)
        : undefined
      : (parseOptionalNumber(values.bathrooms) ?? 0),
    expectedMonthlyRentRwf: hasUnits
      ? isSimilarBuilding
        ? parseOptionalNumber(values.expectedRent)
        : undefined
      : parseOptionalNumber(values.expectedRent),
    securityDepositRwf: hasUnits
      ? undefined
      : parseOptionalNumber(values.securityDeposit),
    availableFrom: hasUnits ? undefined : values.availableFrom || undefined,
    description: isDifferentBuilding
      ? undefined
      : values.description.trim() || undefined,
    amenities: amenitiesChanged ? nextAmenities : undefined,
    costResponsibilities: isDifferentBuilding ? null : values.costResponsibilities,
    groupId: serviceMode === "managed" ? values.groupId || null : null,
    hasUnits,
    mode: hasUnits ? "MULTI_UNIT" : "STANDALONE",
    unitListingMode: values.unitListingMode || undefined,
    declaredUnitCount: hasUnits ? Number(values.declaredUnitCount) : undefined,
    highlights: isDifferentBuilding ? [] : values.highlights,
  };

  return toPropertyWritePayload(
    writeItem,
    {
      address: values.address,
      city: values.city,
      province: values.province,
      district: values.district,
      sector: values.sector,
      mode: hasUnits ? "MULTI_UNIT" : "STANDALONE",
      unitListingMode: hasUnits
        ? (values.unitListingMode as "SIMILAR" | "DIFFERENT")
        : undefined,
      declaredUnitCount: hasUnits
        ? Number(values.declaredUnitCount)
        : undefined,
      photos: prepared.photos,
      mediaTokens: prepared.mediaTokens,
      hasParking:
        isNew || amenityFlags.hasParking !== initialAmenityFlags.hasParking
          ? amenityFlags.hasParking
          : undefined,
      hasWifi:
        isNew || amenityFlags.hasWifi !== initialAmenityFlags.hasWifi
          ? amenityFlags.hasWifi
          : undefined,
      securityIncluded:
        isNew ||
        amenityFlags.securityIncluded !== initialAmenityFlags.securityIncluded
          ? amenityFlags.securityIncluded
          : undefined,
      costResponsibilities: isDifferentBuilding
        ? undefined
        : Object.entries(values.costResponsibilities ?? {}).some(
              ([key, val]) =>
                key === "custom" ? Array.isArray(val) && val.length > 0 : Boolean(val),
            )
          ? values.costResponsibilities
          : isNew
            ? undefined
            : null,
    },
    { includeMode: isNew },
  );
}
