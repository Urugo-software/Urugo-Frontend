import { Building2, Home } from "lucide-react";

export const AMENITY_OPTIONS = [
  { value: "Parking", key: "parking" },
  { value: "WiFi", key: "wifi" },
  { value: "24/7 Security", key: "security247" },
  { value: "Water Tank", key: "waterTank" },
  { value: "Garden", key: "garden" },
  { value: "Furnished", key: "furnished" },
  { value: "Solar Heater", key: "solarHeater" },
  { value: "Gated Compound", key: "gatedCompound" },
] as const;

export const SELECT_STYLE =
  "h-10 w-full rounded-none border border-input bg-white px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50";

export const STRUCTURE_OPTIONS = [
  {
    hasUnits: false,
    titleKey: "standaloneTitle",
    descriptionKey: "standaloneDesc",
    icon: Home,
  },
  {
    hasUnits: true,
    titleKey: "multiUnitTitle",
    descriptionKey: "multiUnitDesc",
    icon: Building2,
  },
] as const;
