import type { PropertyUnitDto, UnitListingMode } from "@/api/landlord-properties.api";
import {
  existingPhotosToGalleryItems,
  type PropertyGalleryItem,
} from "@/utils/property-gallery";
import {
  SIMILAR_DEFAULT_FIELDS,
  type UnitBuildingDefaults,
  type UnitFormState,
} from "./types";

export function localDateInputValue(): string {
  const today = new Date();
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
}

export function emptyUnitForm(
  defaults: UnitBuildingDefaults,
  isSimilar: boolean,
): UnitFormState {
  return {
    displayName: "",
    unitType: isSimilar ? defaults.unitType ?? "" : "",
    floor: "",
    monthlyRent:
      isSimilar && defaults.monthlyRent !== null
        ? String(defaults.monthlyRent)
        : "",
    securityDeposit: "0",
    initialPaymentMonths: "1",
    availableFrom: localDateInputValue(),
    bedrooms:
      isSimilar && defaults.bedrooms !== null ? String(defaults.bedrooms) : "",
    bathrooms:
      isSimilar && defaults.bathrooms !== null
        ? String(defaults.bathrooms)
        : "",
    description: isSimilar ? defaults.description ?? "" : "",
    highlights: isSimilar ? defaults.highlights : [],
    amenities: isSimilar ? defaults.amenities : [],
    photos: [],
    defaultOverrideFields: isSimilar ? [] : [...SIMILAR_DEFAULT_FIELDS],
  };
}

export function unitToForm(unit: PropertyUnitDto): UnitFormState {
  return {
    displayName: unit.displayName ?? "",
    unitType: unit.unitType ?? "",
    floor: unit.floor ?? "",
    monthlyRent:
      unit.monthlyRent !== null && unit.monthlyRent !== undefined
        ? String(unit.monthlyRent)
        : "",
    securityDeposit:
      unit.securityDeposit !== null && unit.securityDeposit !== undefined
        ? String(unit.securityDeposit)
        : "0",
    initialPaymentMonths:
      unit.initialPaymentMonths !== null &&
      unit.initialPaymentMonths !== undefined
        ? String(unit.initialPaymentMonths)
        : "1",
    availableFrom: unit.availableFrom ? unit.availableFrom.slice(0, 10) : "",
    bedrooms:
      unit.bedrooms !== null && unit.bedrooms !== undefined
        ? String(unit.bedrooms)
        : "0",
    bathrooms:
      unit.bathrooms !== null && unit.bathrooms !== undefined
        ? String(unit.bathrooms)
        : "0",
    description: unit.description ?? "",
    highlights: unit.highlights ?? [],
    amenities: unit.amenities ?? [],
    photos: existingPhotosToGalleryItems(unit.photos ?? []),
    defaultOverrideFields: unit.defaultOverrideFields ?? [
      ...SIMILAR_DEFAULT_FIELDS,
    ],
  };
}

interface PreparedUnitPhotos {
  items: PropertyGalleryItem[];
  photos: string[];
  mediaTokens: string[];
}

interface BuildUnitPayloadOptions {
  managesUnitPhotos: boolean;
  prepared: PreparedUnitPhotos;
  unitListingMode: UnitListingMode | null;
}

export function buildUnitPayload(
  form: UnitFormState,
  {
    managesUnitPhotos,
    prepared,
    unitListingMode,
  }: BuildUnitPayloadOptions,
): Record<string, unknown> {
  return {
    displayName: form.displayName.trim(),
    unitType: form.unitType.trim() || null,
    floor: form.floor.trim() || null,
    monthlyRent: form.monthlyRent.trim() ? Number(form.monthlyRent) : null,
    securityDeposit: form.securityDeposit.trim()
      ? Number(form.securityDeposit)
      : null,
    initialPaymentMonths: form.initialPaymentMonths.trim()
      ? Number(form.initialPaymentMonths)
      : null,
    availableFrom: form.availableFrom.trim() || null,
    bedrooms: form.bedrooms.trim() ? Number(form.bedrooms) : null,
    bathrooms: form.bathrooms.trim() ? Number(form.bathrooms) : null,
    description: form.description.trim() || null,
    highlights: form.highlights.map((item) => item.trim()).filter(Boolean),
    amenities: form.amenities,
    ...(managesUnitPhotos ? { photos: prepared.photos } : {}),
    ...(managesUnitPhotos && prepared.mediaTokens.length > 0
      ? { property_media: prepared.mediaTokens }
      : {}),
    ...(unitListingMode === "SIMILAR"
      ? { defaultOverrideFields: form.defaultOverrideFields }
      : {}),
  };
}
