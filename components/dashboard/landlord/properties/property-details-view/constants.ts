import type { StatusTone } from "@/components/shared/StatusBadge";
import type { ListingStatus } from "@/types/landlord";

export const LISTING_TONE: Record<ListingStatus, StatusTone> = {
  Published: "success",
  Draft: "neutral",
  Paused: "warning",
  Rented: "info",
  Archived: "neutral",
};

export const AMENITY_KEYS: Record<string, string> = {
  Parking: "parking",
  WiFi: "wifi",
  "24/7 Security": "security247",
  "Water Tank": "waterTank",
  Garden: "garden",
  Furnished: "furnished",
  "Solar Heater": "solarHeater",
  "Gated Compound": "gatedCompound",
};

export const SEED_PROPERTY_IDS = new Set(["prop-101", "prop-102", "prop-103"]);
