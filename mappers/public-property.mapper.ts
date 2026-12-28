import type { BackendPublicListing, BackendPublicProperty } from "@/api/property.api";
import type { Property } from "@/types/properties";
import { getInitials } from "@/utils/initials";
import { canonicalizeAmenityList } from "@/utils/property-amenities";

export interface RelatedPublicProperty {
  id: string;
  image: string;
  headline: string;
  location: string;
  price: string;
  currency: string;
  period: string;
}

export function toPublicPropertyDto(raw: BackendPublicListing): BackendPublicProperty {
  const rent = raw.monthlyRent ?? raw.minRent;
  return {
    id: raw.id,
    propertyId: raw.propertyId,
    title: raw.listingType === "UNIT" ? raw.unitName || raw.title : raw.title,
    address: raw.address,
    city: raw.city,
    province: raw.province,
    district: raw.district,
    sector: raw.sector,
    bedrooms: raw.bedrooms ?? undefined,
    bathrooms: raw.bathrooms ?? undefined,
    hasParking: raw.hasParking,
    hasWifi: raw.hasWifi,
    securityIncluded: raw.securityIncluded,
    includesWater: raw.includesWater,
    includesElectricity: raw.includesElectricity,
    costResponsibilities: raw.costResponsibilities ?? null,
    monthlyRent: rent,
    securityDeposit: raw.securityDeposit ?? null,
    initialPaymentMonths: raw.initialPaymentMonths ?? null,
    initialPaymentPrice:
      raw.listingType === "SIMILAR_BUILDING"
        ? null
        : (raw.initialPaymentPrice ?? null),
    property_type: raw.propertyType,
    property_photos: raw.photos,
    amenities: raw.amenities,
    status: "AVAILABLE",
    description: raw.description,
    highlights: raw.highlights,
    listingType: raw.listingType,
    unitId: raw.unitId,
    minRent: raw.minRent,
    maxRent: raw.maxRent,
    declaredUnits: raw.declaredUnits,
    configuredUnits: raw.configuredUnits,
    availableUnits: raw.availableUnits,
    availableFrom: raw.availableFrom,
    contact: raw.contact,
  };
}

function getHeadline(property: BackendPublicProperty): string {
  return property.title || `${property.property_type} in ${property.district}`;
}

export function toPropertyDetailsModel(raw: BackendPublicProperty): Property {
  const headline = getHeadline(raw);
  const landlordName = raw.contact?.landlord?.name || "Property owner";
  const landlordPhone = raw.contact?.landlord?.phoneNumber || "";
  const isSimilarBuilding = raw.listingType === "SIMILAR_BUILDING";
  const rentAmount = raw.minRent ?? raw.monthlyRent;
  const moveInCosts: Property["moveInCosts"] = [];
  let canCalculateMoveInTotal = true;
  if (!isSimilarBuilding) {
    const hasAdvanceMonths =
      typeof raw.initialPaymentMonths === "number" &&
      raw.initialPaymentMonths > 0;
    const hasAdvancePrice =
      typeof raw.initialPaymentPrice === "number" &&
      raw.initialPaymentPrice > 0;
    if (hasAdvanceMonths && hasAdvancePrice) {
      moveInCosts.push({
        label: `Initial rent (${raw.initialPaymentMonths} mo)`,
        amount: raw.initialPaymentPrice as number,
      });
    } else if (hasAdvanceMonths && !hasAdvancePrice) {
      // Cannot reliably compute move-in total if advance rent months are set without an amount.
      canCalculateMoveInTotal = false;
    }
    if (typeof raw.securityDeposit === "number" && raw.securityDeposit > 0) {
      moveInCosts.push({
        label: "Security deposit",
        amount: raw.securityDeposit,
      });
    }
  }

  // Only expenses explicitly configured as included, paid separately, or covered by landlord are listed.
  // Amenity availability (e.g. WiFi, parking) never implies cost inclusion.
  const includedInRent: string[] = [];
  const paidSeparately: string[] = [];
  const coveredByLandlord: string[] = [];
  const notSpecifiedCustom: string[] = [];
  const customExpenses: NonNullable<Property["costSummary"]>["customExpenses"] = [];
  const responsibilities = raw.costResponsibilities ?? {};
  const configuredKeys = new Set<string>(Object.keys(responsibilities));
  for (const [key, value] of Object.entries(responsibilities)) {
    if (key === "custom") {
      if (Array.isArray(value)) {
        for (const item of value) {
          if (!item || typeof item.name !== "string") continue;
          const name = item.name.trim();
          if (!name) continue;
          customExpenses.push(item);
          if (item.responsibility === "INCLUDED_IN_RENT") includedInRent.push(name);
          else if (item.responsibility === "PAID_SEPARATELY") paidSeparately.push(name);
          else if (item.responsibility === "COVERED_BY_LANDLORD") coveredByLandlord.push(name);
          else if (item.responsibility === "NOT_SPECIFIED") notSpecifiedCustom.push(name);
        }
      }
      continue;
    }
    if (value === "INCLUDED_IN_RENT") includedInRent.push(key);
    else if (value === "PAID_SEPARATELY") paidSeparately.push(key);
    else if (value === "COVERED_BY_LANDLORD") coveredByLandlord.push(key);
  }
  // Legacy boolean fallback only for keys not explicitly configured in costResponsibilities.
  if (!configuredKeys.has("water") && raw.includesWater) includedInRent.push("water");
  if (!configuredKeys.has("electricity") && raw.includesElectricity) includedInRent.push("electricity");

  const amenityNames = canonicalizeAmenityList(raw.amenities ?? []);
  const photos = raw.property_photos?.length
    ? raw.property_photos
    : ["/assets/home/im1.webp"];

  return {
    id: raw.id,
    propertyId: raw.propertyId,
    listingType: raw.listingType,
    unitId: raw.unitId,
    minRent: raw.minRent ?? raw.monthlyRent,
    maxRent: raw.maxRent ?? raw.monthlyRent,
    declaredUnits: raw.declaredUnits,
    configuredUnits: raw.configuredUnits,
    availableUnits: raw.availableUnits,
    highlights: raw.highlights ?? [],
    headline,
    ownerName: landlordName,
    price: raw.minRent !== undefined && raw.maxRent !== undefined && raw.minRent !== raw.maxRent
      ? `${raw.minRent.toLocaleString()}–${raw.maxRent.toLocaleString()}`
      : raw.monthlyRent.toLocaleString(),
    currency: "RWF",
    period: "month",
    location: [raw.address, raw.sector, raw.district, raw.city]
      .filter(Boolean)
      .join(", "),
    district: raw.district,
    sector: raw.sector ?? "",
    beds: raw.bedrooms ?? 0,
    baths: raw.bathrooms ?? 0,
    parking: Boolean(raw.hasParking),
    isVerified: false,
    availabilityStatus: raw.status === "AVAILABLE" ? "available" : "unavailable",
    description: raw.description || "",
    images: photos.map((url, index) => ({
      id: `${raw.id}-img-${index}`,
      image: url,
      alt: `${headline} photo ${index + 1}`,
    })),
    amenities: amenityNames.map((name, index) => ({
      id: `${raw.id}-am-${index}`,
      name,
      icon: "check",
    })),
    moveInCosts,
    recurringCosts: isSimilarBuilding || !(rentAmount > 0)
      ? []
      : [
          {
            label: "Monthly rent",
            amount: rentAmount,
            payer: "TENANT",
            isEstimated: false,
          },
        ],
    costSummary: isSimilarBuilding
      ? { monthlyRent: null, includedInRent: [], paidSeparately: [], coveredByLandlord: [], notSpecifiedCustom: [], customExpenses: [], canCalculateMoveInTotal: false }
      : {
          monthlyRent: rentAmount > 0 ? rentAmount : null,
          includedInRent,
          paidSeparately,
          coveredByLandlord,
          ...(notSpecifiedCustom.length > 0 ? { notSpecifiedCustom } : {}),
          ...(customExpenses.length > 0 ? { customExpenses } : {}),
          canCalculateMoveInTotal,
        },
    landlord: {
      id: raw.id,
      name: landlordName,
      initials: getInitials(landlordName) || "UR",
      phone: landlordPhone,
      whatsapp: landlordPhone,
      isVerified: false,
    },
    availableFrom: raw.availableFrom ?? "Immediately",
  };
}

export function toRelatedPublicProperty(
  raw: BackendPublicProperty,
): RelatedPublicProperty {
  return {
    id: raw.id,
    image: raw.property_photos?.[0] ?? "/assets/home/im1.webp",
    headline: getHeadline(raw),
    location: [raw.address, raw.sector, raw.district].filter(Boolean).join(", "),
    price: raw.monthlyRent.toLocaleString(),
    currency: "RWF",
    period: "month",
  };
}

export function toPropertyMetadata(raw: BackendPublicProperty) {
  const headline = getHeadline(raw);
  return {
    title: `${headline} — ${raw.district}`,
    description: raw.description || headline,
  };
}
