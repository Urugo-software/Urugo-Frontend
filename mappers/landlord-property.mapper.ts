import type {
  LandlordPropertyItem,
  ListingStatus,
  PropertyGroup,
} from "@/types/landlord";
import type { PropertyCostResponsibilities } from "@/types/properties";
import type {
  PropertyDto,
  PropertyGroupDto,
  PropertyStatus,
} from "@/api/landlord-properties.api";

const statusToListing: Record<string, ListingStatus> = {
  DRAFT: "Draft",
  PENDING_APPROVAL: "Draft",
  REJECTED: "Draft",
  AVAILABLE: "Published",
  RESERVED: "Rented",
  OCCUPIED: "Rented",
  MAINTENANCE: "Paused",
  OFF_MARKET: "Archived",
};

export function mapLandlordProperty(dto: PropertyDto): LandlordPropertyItem {
  const gallery = dto.property_photos ?? [];
  const location = [dto.address, dto.sector, dto.district, dto.city]
    .filter((part): part is string => Boolean(part?.trim()))
    .join(", ");

  return {
    id: dto.id,
    name: dto.title,
    address: dto.address,
    city: dto.city,
    province: dto.province,
    district: dto.district,
    sector: dto.sector ?? undefined,
    groupId: dto.groupId,
    location,
    image: gallery[0],
    gallery,
    verifiedMedia: dto.mediaAssets ?? [],
    description: dto.description ?? undefined,
    bedrooms: dto.bedrooms ?? undefined,
    bathrooms: dto.bathrooms ?? undefined,
    amenities: dto.amenities ?? [],
    securityDepositRwf: dto.securityDeposit ?? undefined,
    availableFrom: dto.availableFrom?.slice(0, 10),
    listingStatus:
      !dto.isActive && !["OCCUPIED", "RESERVED"].includes(dto.status)
        ? "Paused"
        : (statusToListing[dto.status] ?? "Draft"),
    expectedMonthlyRentRwf: dto.monthlyRent ?? undefined,
    initialPaymentMonths: dto.initialPaymentMonths ?? undefined,
    costResponsibilities: dto.costResponsibilities ?? null,
    mode: dto.mode ?? null,
    unitListingMode: dto.unitListingMode ?? null,
    declaredUnitCount: dto.declaredUnitCount ?? null,
    highlights: dto.highlights ?? [],
    totalUnits: dto._count?.units,
    occupiedUnits:
      typeof dto.occupiedUnits === "number"
        ? dto.occupiedUnits
        : Array.isArray(dto.units)
          ? dto.units.length
          : undefined,
    hasUnits: dto.mode === "MULTI_UNIT",
    occupancyStatus:
      dto.mode === "MULTI_UNIT"
        ? (() => {
            const total = dto._count?.units ?? 0;
            const occupied =
              typeof dto.occupiedUnits === "number"
                ? dto.occupiedUnits
                : Array.isArray(dto.units)
                  ? dto.units.length
                  : 0;
            if (total <= 0) return undefined;
            if (occupied >= total) return "Occupied";
            if (occupied > 0) return "Partial";
            return "Vacant";
          })()
        : undefined,
    status: dto.status as PropertyStatus,
    isActive: dto.isActive,
    viewsCount: typeof dto.viewsCount === "number" ? dto.viewsCount : 0,
    type: dto.property_type,
  };
}

export function mapLandlordPropertyGroup(dto: PropertyGroupDto): PropertyGroup {
  return {
    id: dto.id,
    name: dto.name,
    location: dto.location ?? undefined,
    coverImage: dto.coverImage ?? undefined,
    sortOrder: dto.sortOrder ?? 0,
    totalProperties: dto.totalProperties ?? dto._count?.properties,
    availableProperties: dto.availableProperties,
    occupiedProperties: dto.occupiedProperties,
  };
}

const listingToAvailability: Record<ListingStatus, string> = {
  Draft: "DRAFT",
  Published: "AVAILABLE",
  Paused: "MAINTENANCE",
  Rented: "RESERVED",
  Archived: "OFF_MARKET",
};

/** Maps landlord lifecycle actions to the backend's supported statuses. */
export const listingStatusToAvailabilityStatus: Partial<
  Record<ListingStatus, "DRAFT" | "AVAILABLE" | "OCCUPIED" | "MAINTENANCE" | "OFF_MARKET">
> = {
  Draft: "DRAFT",
  Published: "AVAILABLE",
  Rented: "OCCUPIED",
  Paused: "MAINTENANCE",
  Archived: "OFF_MARKET",
};

export function toAvailabilityStatus(status: ListingStatus): string {
  return listingToAvailability[status];
}

export const listingStatusToPropertyStatus: Record<string, string> = {
  Draft: "DRAFT",
  Published: "AVAILABLE",
  Paused: "MAINTENANCE",
  Rented: "RESERVED",
  Archived: "OFF_MARKET",
};

export interface LandlordPropertyWriteFields {
  address: string;
  city: string;
  province: string;
  district: string;
  sector?: string;
  mode: "STANDALONE" | "MULTI_UNIT";
  unitListingMode?: "SIMILAR" | "DIFFERENT";
  declaredUnitCount?: number;
  initialPaymentMonths?: number;
  hasParking?: boolean;
  hasWifi?: boolean;
  includesWater?: boolean;
  includesElectricity?: boolean;
  securityIncluded?: boolean;
  costResponsibilities?: PropertyCostResponsibilities | null;
  photos: string[];
  mediaTokens?: string[];
}

/**
 * Map the landlord form onto the actual create/update DTO.
 *
 * - `property_type` is the category field; `type` is never sent.
 * - `mode` is only sent on create because the update DTO protects it.
 * - Rental terms are omitted for MULTI_UNIT properties, matching the backend.
 * - `property_media` is omitted when there are no newly uploaded images.
 */
export function toPropertyWritePayload(
  input: Partial<LandlordPropertyItem>,
  fields: LandlordPropertyWriteFields,
  options: { includeMode?: boolean } = {},
): Record<string, unknown> {
  const isMultiUnit = fields.mode === "MULTI_UNIT";
  const payload: Record<string, unknown> = {
    title: input.name?.trim(),
    address: fields.address.trim(),
    city: fields.city.trim(),
    province: fields.province.trim(),
    district: fields.district.trim().toUpperCase(),
    sector: fields.sector?.trim() || undefined,
    property_type: input.type,
    description: input.description ?? "",
    property_photos: fields.photos,
    groupId: input.groupId ?? null,
    highlights: input.highlights ?? [],
  };

  if (input.amenities !== undefined) {
    payload.amenities = input.amenities;
  }

  // Only send flags the form actually represents. Omitting them on update
  // preserves backend values that have no matching Amenities toggle.
  if (fields.hasParking !== undefined) payload.hasParking = fields.hasParking;
  if (fields.hasWifi !== undefined) payload.hasWifi = fields.hasWifi;
  if (fields.securityIncluded !== undefined) {
    payload.securityIncluded = fields.securityIncluded;
  }
  if (fields.includesWater !== undefined) {
    payload.includesWater = fields.includesWater;
  }
  if (fields.includesElectricity !== undefined) {
    payload.includesElectricity = fields.includesElectricity;
  }
  if (fields.costResponsibilities !== undefined) {
    payload.costResponsibilities = fields.costResponsibilities;
  }

  if (options.includeMode) {
    payload.mode = fields.mode;
  }

  if (isMultiUnit) {
    payload.unitListingMode = fields.unitListingMode;
    payload.declaredUnitCount = fields.declaredUnitCount;
    if (fields.unitListingMode === "SIMILAR") {
      payload.bedrooms = input.bedrooms;
      payload.bathrooms = input.bathrooms;
      payload.monthlyRent = input.expectedMonthlyRentRwf;
    }
  }

  if (!isMultiUnit) {
    payload.bedrooms = input.bedrooms;
    payload.bathrooms = input.bathrooms;
    payload.monthlyRent = input.expectedMonthlyRentRwf;
    payload.securityDeposit = input.securityDepositRwf ?? null;
    payload.availableFrom = input.availableFrom ?? null;
    if (fields.initialPaymentMonths !== undefined) {
      payload.initialPaymentMonths = fields.initialPaymentMonths;
    }
  }

  if (fields.mediaTokens && fields.mediaTokens.length > 0) {
    payload.property_media = fields.mediaTokens;
  }

  return payload;
}
