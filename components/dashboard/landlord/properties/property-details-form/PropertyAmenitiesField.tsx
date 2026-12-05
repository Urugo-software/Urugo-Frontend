import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { AMENITY_OPTIONS } from "./constants";
import type { PropertyForm } from "./types";

export function PropertyAmenitiesField({ form }: { form: PropertyForm }) {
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
        render={({ field }) => (
          <div className="flex flex-wrap gap-2">
            {AMENITY_OPTIONS.map(({ value: amenity, key }) => {
              const checked = field.value.includes(amenity);
              return (
                <button
                  key={amenity}
                  type="button"
                  aria-pressed={checked}
                  onClick={() =>
                    field.onChange(
                      checked
                        ? field.value.filter((item) => item !== amenity)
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
        )}
      />
    </FieldSet>
  );
}
