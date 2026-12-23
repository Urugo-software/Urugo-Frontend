import { useTranslations } from "next-intl";
import { PropertyCustomAmenitiesInput } from "../property-details-form/PropertyCustomAmenitiesInput";
import { amenityCanonicalKey } from "@/utils/property-amenities";
import { DefaultValueToggle } from "./DefaultValueToggle";
import {
  UNIT_AMENITIES,
  type UnitDefaultToggle,
  type UnitFieldChange,
  type UnitFormState,
} from "./types";

interface UnitAmenitiesFieldProps {
  form: UnitFormState;
  isSimilar: boolean;
  onFieldChange: UnitFieldChange;
  onUseDefault: UnitDefaultToggle;
}

const PREDEFINED_KEYS = new Set(UNIT_AMENITIES.map((item) => amenityCanonicalKey(item)));

export function UnitAmenitiesField({
  form,
  isSimilar,
  onFieldChange,
  onUseDefault,
}: UnitAmenitiesFieldProps) {
  const tUnits = useTranslations("landlord.properties.units");
  const customItems = form.amenities.filter(
    (item) => !PREDEFINED_KEYS.has(amenityCanonicalKey(item)),
  );

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-ink">Unit Amenities</p>
      {isSimilar && (
        <DefaultValueToggle
          label={tUnits("useBuildingDefault")}
          checked={!form.defaultOverrideFields.includes("amenities")}
          onChange={(checked) => onUseDefault("amenities", checked)}
        />
      )}
      <div className="flex flex-wrap gap-1.5">
        {UNIT_AMENITIES.map((item) => {
          const targetKey = amenityCanonicalKey(item);
          const active = form.amenities.some(
            (amenity) => amenityCanonicalKey(amenity) === targetKey,
          );
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() =>
                onFieldChange(
                  "amenities",
                  active
                    ? form.amenities.filter(
                        (amenity) => amenityCanonicalKey(amenity) !== targetKey,
                      )
                    : [...form.amenities, item],
                )
              }
              className={`cursor-pointer border px-2.5 py-1 text-xs ${
                active
                  ? "border-brand-blue bg-brand-tint text-brand-blue"
                  : "border-line bg-white text-body"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
      <PropertyCustomAmenitiesInput
        allAmenities={form.amenities}
        customAmenities={customItems}
        onChange={(next) => onFieldChange("amenities", next)}
      />
    </div>
  );
}
