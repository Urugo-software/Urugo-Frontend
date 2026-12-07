import { useTranslations } from "next-intl";
import { Field, FieldLabel } from "@/components/ui/field";
import { SELECT_STYLE } from "./constants";
import type { PropertyForm } from "./types";

interface PropertyTypeFieldsProps {
  form: PropertyForm;
  isMultiUnit: boolean;
  isDifferentBuilding: boolean;
}

export function PropertyTypeFields({
  form,
  isMultiUnit,
  isDifferentBuilding,
}: PropertyTypeFieldsProps) {
  const t = useTranslations("landlord.properties.form");
  const tTypes = useTranslations("landlord.properties.types");
  const { register } = form;

  return (
    <>
      {!isDifferentBuilding && (
        <Field>
          <FieldLabel htmlFor="property-type" className="text-sm">
            {t("propertyTypeLabel")} <span className="text-rose-600">*</span>
          </FieldLabel>
          <select
            id="property-type"
            className={SELECT_STYLE}
            {...register("type")}
          >
            <option value="HOUSE">{tTypes("HOUSE")}</option>
            <option value="APARTMENT">{tTypes("APARTMENT")}</option>
            <option value="COMMERCIAL">{tTypes("COMMERCIAL")}</option>
          </select>
        </Field>
      )}

      {!isMultiUnit && (
        <Field>
          <FieldLabel htmlFor="property-listing-status" className="text-sm">
            {t("listingVisibilityLabel")}
          </FieldLabel>
          <select
            id="property-listing-status"
            className={SELECT_STYLE}
            {...register("listingStatus")}
          >
            <option value="Published">{t("visibilityPublished")}</option>
            <option value="Draft">{t("visibilityDraft")}</option>
          </select>
        </Field>
      )}
    </>
  );
}
