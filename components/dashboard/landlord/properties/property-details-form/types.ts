import type { UseFormReturn } from "react-hook-form";
import type { LandlordPropertyItem, ListingStatus } from "@/types/landlord";
import type {
  CostExpenseKey,
  CustomCostResponsibilityValue,
  PropertyCostResponsibilities,
} from "@/types/properties";
import type { PropertyGalleryItem } from "@/utils/property-gallery";

export interface PropertyFields {
  name: string;
  address: string;
  city: string;
  province: string;
  district: string;
  sector: string;
  type: LandlordPropertyItem["type"];
  expectedRent: string;
  securityDeposit: string;
  bedrooms: string;
  bathrooms: string;
  availableFrom: string;
  description: string;
  amenities: string[];
  costResponsibilities: PropertyCostResponsibilities;
  listingStatus: ListingStatus;
  hasUnits: boolean;
  unitListingMode: "SIMILAR" | "DIFFERENT" | "";
  declaredUnitCount: string;
  highlights: string[];
  groupId: string;
  gallery: PropertyGalleryItem[];
}

export interface PropertyPreviewValues {
  name?: string;
  sector?: string;
  district?: string;
  city?: string;
  description?: string;
  bedrooms?: string;
  bathrooms?: string;
  expectedRent?: string;
  securityDeposit?: string;
  highlights?: string[];
  amenities?: string[];
  costResponsibilities?: Partial<
    Record<CostExpenseKey, CustomCostResponsibilityValue>
  > & {
    custom?: Array<{ name?: string; responsibility?: CustomCostResponsibilityValue }>;
  };
  gallery?: Array<{ url?: string }>;
}

export type PropertyForm = UseFormReturn<PropertyFields>;

export interface PropertyBuildingFlags {
  isMultiUnit: boolean;
  isDifferentBuilding: boolean;
  isSimilarBuilding: boolean;
}

export interface PropertyGroupOption {
  id: string;
  name: string;
}
