import { getTranslations } from "next-intl/server";
import {
  CarFront,
  CheckCircle2,
  Droplets,
  Flame,
  Fence,
  ShieldCheck,
  Sofa,
  Trees,
  Wifi,
} from "lucide-react";

import type { PropertyAmenity } from "@/types/properties";

interface PropertyAmenitiesProps {
  amenities: PropertyAmenity[];
}

const PREDEFINED_ICON_MAP = {
  parking: CarFront,
  wifi: Wifi,
  "wi-fi": Wifi,
  "24/7 security": ShieldCheck,
  "water tank": Droplets,
  garden: Trees,
  furnished: Sofa,
  "solar heater": Flame,
  "gated compound": Fence,
} as const;

const AMENITY_LABEL_KEYS = {
  parking: "parking",
  wifi: "wifi",
  "wi-fi": "wifi",
  "24/7 security": "security247",
  "water tank": "waterTank",
  garden: "garden",
  furnished: "furnished",
  "solar heater": "solarHeater",
  "gated compound": "gatedCompound",
  "water included": "waterIncluded",
  "wifi included": "wifiIncluded",
  "laundry area": "laundryArea",
  "private parking": "privateParking",
  "spacious living room": "spaciousLivingRoom",
  "furnished living room": "furnishedLivingRoom",
} as const;

export default async function PropertyAmenities({
  amenities,
}: PropertyAmenitiesProps) {
  if (!amenities || amenities.length === 0) {
    return null;
  }

  const t = await getTranslations("properties");

  const resolveAmenityName = (name: string) => {
    const key =
      AMENITY_LABEL_KEYS[
        name.trim().toLowerCase() as keyof typeof AMENITY_LABEL_KEYS
      ];
    return key ? t(`amenityLabels.${key}`) : name;
  };

  return (
    <section className="mt-7">
      <h2 className="mb-4 text-lg font-extrabold text-ink">
        {t("details.amenitiesHeading")}
      </h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {amenities.map((amenity) => {
          const lookup = amenity.name.trim().toLowerCase() as keyof typeof PREDEFINED_ICON_MAP;
          const Icon = PREDEFINED_ICON_MAP[lookup] ?? CheckCircle2;
          return (
            <div
              key={amenity.id}
              className="flex items-center gap-2.5 text-sm text-ink"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface">
                <Icon aria-hidden="true" className="size-4 text-brand" />
              </div>
              <span>{resolveAmenityName(amenity.name)}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
