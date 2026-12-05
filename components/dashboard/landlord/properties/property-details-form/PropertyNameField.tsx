import { useTranslations } from "next-intl";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { PropertyForm } from "./types";

export function PropertyNameField({
  form,
  isMultiUnit,
}: {
  form: PropertyForm;
  isMultiUnit: boolean;
}) {
  const t = useTranslations("landlord.properties.form");
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <Field className="sm:col-span-2">
      <FieldLabel htmlFor="property-name" className="text-sm">
        {isMultiUnit ? t("buildingNameLabel") : t("propertyNameLabel")}{" "}
        <span className="text-rose-600">*</span>
      </FieldLabel>
      <Input
        id="property-name"
        placeholder={
          isMultiUnit
            ? t("buildingNamePlaceholder")
            : t("propertyNamePlaceholder")
        }
        aria-required
        aria-invalid={!!errors.name}
        aria-describedby={errors.name && "property-name-error"}
        className="h-10 rounded-none"
        {...register("name", {
          validate: (value) => !!value.trim() || t("nameRequired"),
        })}
      />
      <FieldError id="property-name-error">{errors.name?.message}</FieldError>
    </Field>
  );
}
