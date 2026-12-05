import type {
  PropertyStatus,
  PropertyUnitDto,
  UnitListingMode,
} from "@/api/landlord-properties.api";
import type { LandlordServiceMode } from "@/types/landlord";
import type { PropertyGalleryItem } from "@/utils/property-gallery";

export interface UnitFormState {
  displayName: string;
  unitType: string;
  floor: string;
  monthlyRent: string;
  securityDeposit: string;
  initialPaymentMonths: string;
  availableFrom: string;
  bedrooms: string;
  bathrooms: string;
  description: string;
  highlights: string[];
  amenities: string[];
  photos: PropertyGalleryItem[];
  defaultOverrideFields: string[];
}

export const SIMILAR_DEFAULT_FIELDS = [
  "unitType",
  "bedrooms",
  "bathrooms",
  "monthlyRent",
  "amenities",
  "description",
  "highlights",
] as const;

export type SimilarDefaultField = (typeof SIMILAR_DEFAULT_FIELDS)[number];

export const UNIT_AMENITIES = [
  "Balcony",
  "Parking",
  "WiFi",
  "Water Tank",
  "Furnished",
  "Solar Heater",
  "Air Conditioning",
];

export interface UnitBuildingDefaults {
  unitType: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  monthlyRent: number | null;
  amenities: string[];
  description: string | null;
  highlights: string[];
}

export interface UnitPanelParent {
  title: string;
  address: string;
  city: string;
  district: string;
  defaults: UnitBuildingDefaults;
}

export interface PropertyUnitsPanelProps {
  propertyId: string;
  serviceMode: LandlordServiceMode;
  parent: UnitPanelParent;
  unitListingMode: UnitListingMode | null;
  parentStatus: PropertyStatus;
  parentIsActive: boolean;
  parentPhotoCount: number;
  units: PropertyUnitDto[];
  isPending: boolean;
  isError: boolean;
}

export type UnitFieldChange = <K extends keyof UnitFormState>(
  field: K,
  value: UnitFormState[K],
) => void;

export type UnitDefaultToggle = (
  field: SimilarDefaultField,
  useDefault: boolean,
) => void;
