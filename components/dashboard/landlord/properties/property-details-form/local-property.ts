import type {
  LandlordPropertyItem,
  LandlordServiceMode,
} from "@/types/landlord";
import type { PropertyFields } from "./types";
import { parseOptionalNumber } from "./property-payload";

export function buildLocalProperty(
  saved: LandlordPropertyItem,
  values: PropertyFields,
  prepared: { photos: string[] },
  {
    hasUnits,
    serviceMode,
  }: { hasUnits: boolean; serviceMode: LandlordServiceMode },
) {
  return {
    name: saved.name ?? values.name.trim(),
    type: saved.type ?? values.type,
    location:
      saved.location ??
      [values.sector, values.district, values.city]
        .filter((part) => part.trim())
        .join(", "),
    groupId: serviceMode === "managed" ? values.groupId || null : null,
    image: saved.image ?? prepared.photos[0],
    gallery: saved.gallery ?? prepared.photos,
    expectedMonthlyRentRwf: hasUnits
      ? undefined
      : (saved.expectedMonthlyRentRwf ?? parseOptionalNumber(values.expectedRent)),
    securityDepositRwf:
      saved.securityDepositRwf ?? parseOptionalNumber(values.securityDeposit),
    bedrooms:
      saved.bedrooms ??
      (hasUnits ? undefined : (parseOptionalNumber(values.bedrooms) ?? 0)),
    bathrooms:
      saved.bathrooms ??
      (hasUnits ? undefined : (parseOptionalNumber(values.bathrooms) ?? 0)),
    availableFrom: saved.availableFrom ?? (values.availableFrom || undefined),
    description: saved.description ?? (values.description.trim() || undefined),
    amenities: saved.amenities ?? values.amenities,
    listingStatus: saved.listingStatus ?? values.listingStatus,
    hasUnits,
    unitListingMode: hasUnits
      ? (values.unitListingMode as "SIMILAR" | "DIFFERENT")
      : null,
    declaredUnitCount: hasUnits ? Number(values.declaredUnitCount) : null,
    highlights: values.highlights,
    address: saved.address ?? values.address.trim(),
    city: saved.city ?? values.city.trim(),
    province: saved.province ?? values.province.trim(),
    district: saved.district ?? values.district,
    sector: saved.sector ?? (values.sector.trim() || undefined),
  };
}
