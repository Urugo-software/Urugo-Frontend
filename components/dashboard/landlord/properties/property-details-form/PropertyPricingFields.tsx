import { useTranslations } from "next-intl";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { PropertyForm } from "./types";

interface PropertyPricingFieldsProps {
  form: PropertyForm;
  isMultiUnit: boolean;
  isSimilarBuilding: boolean;
}

export function PropertyPricingFields({
  form,
  isMultiUnit,
  isSimilarBuilding,
}: PropertyPricingFieldsProps) {
  const t = useTranslations("landlord.properties.form");
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <>
      {(!isMultiUnit || isSimilarBuilding) && (
        <Field>
          <FieldLabel htmlFor="property-rent" className="text-sm">
            {t("monthlyRentLabel")}{" "}
            {!isSimilarBuilding && <span className="text-rose-600">*</span>}
          </FieldLabel>
          <Input
            id="property-rent"
            type="number"
            min={0}
            step={1000}
            placeholder={t("monthlyRentPlaceholder")}
            aria-invalid={!!errors.expectedRent}
            className="h-10 rounded-none"
            {...register("expectedRent", {
              validate: (value) => {
                if (!value.trim()) {
                  return isSimilarBuilding || t("monthlyRentRequired");
                }
                const amount = Number(value);
                return (
                  (Number.isInteger(amount) && amount > 0) ||
                  t("monthlyRentPositive")
                );
              },
            })}
          />
          <FieldError>{errors.expectedRent?.message}</FieldError>
        </Field>
      )}

      {!isMultiUnit && (
        <Field>
          <FieldLabel htmlFor="property-deposit" className="text-sm">
            {t("securityDepositLabel")}
          </FieldLabel>
          <Input
            id="property-deposit"
            type="number"
            min={0}
            step={1000}
            placeholder={t("securityDepositPlaceholder")}
            className="h-10 rounded-none"
            {...register("securityDeposit", {
              validate: (value) =>
                !value.trim() ||
                Number(value) >= 0 ||
                t("depositNonNegative"),
            })}
          />
          <FieldError>{errors.securityDeposit?.message}</FieldError>
        </Field>
      )}
    </>
  );
}
