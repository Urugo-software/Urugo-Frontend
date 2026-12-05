import { useTranslations } from "next-intl";
import { AMENITY_KEYS } from "./constants";

export function PropertyAmenities({ amenities }: { amenities: string[] }) {
  const tAmenities = useTranslations("landlord.properties.amenities");

  return (
    <div className="flex flex-wrap gap-2">
      {amenities.map((amenity) => {
        const amenityKey = AMENITY_KEYS[amenity];
        return (
          <span
            key={amenity}
            className="border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink"
          >
            {amenityKey ? tAmenities(amenityKey) : amenity}
          </span>
        );
      })}
    </div>
  );
}
