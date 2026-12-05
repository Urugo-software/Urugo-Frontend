import { useTranslations } from "next-intl";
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

export function UnitAmenitiesField({
  form,
  isSimilar,
  onFieldChange,
  onUseDefault,
}: UnitAmenitiesFieldProps) {
  const tUnits = useTranslations("landlord.properties.units");

  return (
    <div className="space-y-1.5">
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
          const active = form.amenities.includes(item);
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() =>
                onFieldChange(
                  "amenities",
                  active
                    ? form.amenities.filter((amenity) => amenity !== item)
                    : [...form.amenities, item],
                )
              }
              className={`border px-2.5 py-1 text-xs ${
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
    </div>
  );
}
