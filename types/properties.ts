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

export const COST_EXPENSE_KEYS = [
  "water",
  "electricity",
  "wifi",
  "security",
  "garbage_collection",
  "parking",
  "compound_maintenance",
] as const;

export type CostExpenseKey = (typeof COST_EXPENSE_KEYS)[number];

export const COST_RESPONSIBILITY_VALUES = [
  "INCLUDED_IN_RENT",
  "PAID_SEPARATELY",
  "COVERED_BY_LANDLORD",
] as const;

export type CostResponsibilityValue = (typeof COST_RESPONSIBILITY_VALUES)[number];

export const CUSTOM_COST_RESPONSIBILITY_VALUES = [
  "NOT_SPECIFIED",
  ...COST_RESPONSIBILITY_VALUES,
] as const;

export type CustomCostResponsibilityValue =
  (typeof CUSTOM_COST_RESPONSIBILITY_VALUES)[number];

export interface CustomCostExpense {
  name: string;
  responsibility: CustomCostResponsibilityValue;
}

export type PropertyCostResponsibilities = Partial<
  Record<CostExpenseKey, CustomCostResponsibilityValue>
> & {
  custom?: CustomCostExpense[];
};

export interface PropertyCostSummary {
  monthlyRent: number | null;
  includedInRent: string[];
  paidSeparately: string[];
  coveredByLandlord: string[];
  notSpecifiedCustom?: string[];
  customExpenses?: CustomCostExpense[];
  canCalculateMoveInTotal?: boolean;
}

export interface Property {
  id: string;
  propertyId?: string;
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
  costSummary?: PropertyCostSummary;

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
