import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import {
  amenityCanonicalKey,
  isPredefinedAmenity,
} from "@/utils/property-amenities";
import { AMENITY_OPTIONS } from "./constants";
import { PropertyCustomAmenitiesInput } from "./PropertyCustomAmenitiesInput";
import type { PropertyForm } from "./types";

interface Props {
  form: PropertyForm;
  onDraftChange?: (draft: string) => void;
}

export function PropertyAmenitiesField({ form, onDraftChange }: Props) {
  const t = useTranslations("landlord.properties.form");
  const tAmenities = useTranslations("landlord.properties.amenities");

  return (
    <FieldSet className="border-t border-line pt-5">
      <FieldLegend className="text-xs font-semibold uppercase tracking-wider text-faint">
        {t("amenitiesLegend")}
      </FieldLegend>
      <Controller
        control={form.control}
        name="amenities"
        render={({ field }) => {
          const customItems = field.value.filter((item) => !isPredefinedAmenity(item));
          return (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map(({ value: amenity, key }) => {
                  const targetKey = amenityCanonicalKey(amenity);
                  const checked = field.value.some(
                    (item) => amenityCanonicalKey(item) === targetKey,
                  );
                  return (
                    <button
                      key={amenity}
                      type="button"
                      aria-pressed={checked}
                      onClick={() =>
                        field.onChange(
                          checked
                            ? field.value.filter(
                                (item) => amenityCanonicalKey(item) !== targetKey,
                              )
                            : [...field.value, amenity],
                        )
                      }
                      className={cn(
                        "cursor-pointer border px-3 py-1.5 text-xs font-semibold transition-colors",
                        checked
                          ? "border-brand-blue bg-brand-tint text-brand-blue"
                          : "border-line bg-white text-body hover:bg-surface hover:text-ink",
                      )}
                    >
                      {tAmenities(key)}
                    </button>
                  );
                })}
              </div>
              <PropertyCustomAmenitiesInput
                allAmenities={field.value}
                customAmenities={customItems}
                onChange={field.onChange}
                onDraftChange={onDraftChange}
              />
            </div>
          );
        }}
      />
    </FieldSet>
  );
}
