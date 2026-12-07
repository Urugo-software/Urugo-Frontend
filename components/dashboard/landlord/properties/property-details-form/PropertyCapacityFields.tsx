import { useTranslations } from "next-intl";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { PropertyForm } from "./types";

interface PropertyCapacityFieldsProps {
  form: PropertyForm;
  isMultiUnit: boolean;
  isDifferentBuilding: boolean;
}

export function PropertyCapacityFields({
  form,
  isMultiUnit,
  isDifferentBuilding,
}: PropertyCapacityFieldsProps) {
  const t = useTranslations("landlord.properties.form");
  const { register } = form;

  return (
    <>
      {!isDifferentBuilding && (
        <Field>
          <FieldLabel htmlFor="property-bedrooms" className="text-sm">
            {t("bedroomsLabel")}
          </FieldLabel>
          <Input
            id="property-bedrooms"
            type="number"
            min={0}
            max={20}
            placeholder={t("bedroomsPlaceholder")}
            className="h-10 rounded-none"
            {...register("bedrooms")}
          />
        </Field>
      )}

      {!isDifferentBuilding && (
        <Field>
          <FieldLabel htmlFor="property-bathrooms" className="text-sm">
            {t("bathroomsLabel")}
          </FieldLabel>
          <Input
            id="property-bathrooms"
            type="number"
            min={0}
            max={20}
            placeholder={t("bathroomsPlaceholder")}
            className="h-10 rounded-none"
            {...register("bathrooms")}
          />
        </Field>
      )}

      {!isMultiUnit && (
        <Field>
          <FieldLabel htmlFor="property-available" className="text-sm">
            {t("availableFromLabel")}
          </FieldLabel>
          <Input
            id="property-available"
            type="date"
            className="h-10 rounded-none"
            {...register("availableFrom")}
          />
        </Field>
      )}
    </>
  );
}
