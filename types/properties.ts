import { StaticImageData } from "next/dist/shared/lib/image-external";

export interface PropertyImage {
  id: string;
  image: string | StaticImageData;
  alt: string;
}

export interface PropertyAmenity {
  id: string;
  name: string;
  icon: string;
}

export interface Landlord {
  id: string;
  name: string;
  initials: string;
  phone: string;
  whatsapp: string;
  isVerified: boolean;
}
export interface MoveInCost {
  label: string;
  amount: number;
}

export type CostPayer = "TENANT" | "LANDLORD";

export interface RecurringCost {
  label: string;
  amount: number;
  payer: CostPayer;
  isEstimated: boolean;
}

export interface Property {
  id: string;
  listingType?: "STANDALONE_PROPERTY" | "SIMILAR_BUILDING" | "UNIT";
  unitId?: string | null;
  minRent?: number;
  maxRent?: number;
  declaredUnits?: number | null;
  configuredUnits?: number;
  availableUnits?: number;
  highlights?: string[];

  headline: string;
  ownerName: string;

  price: string;
  currency: string;
  period: string;

  location: string;
  district: string;
  sector: string;

  beds: number;
  baths: number;
  parking: boolean;

  isVerified: boolean;
  availabilityStatus: "available" | "unavailable";

  description: string;

  images: PropertyImage[];
  amenities: PropertyAmenity[];

  moveInCosts: MoveInCost[];
  recurringCosts: RecurringCost[];

  landlord: Landlord;

  availableFrom: string;
}

export interface FeaturedProperty {
  id: string;
  property_photos: string[];
  title: string;
  district: string;
  province: string;
  amenities: string[];
  monthlyRent: number;
}

export interface FeaturedPropertiesResponse {
  data: FeaturedProperty[];
  message: string;
}
