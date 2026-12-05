import { useTranslations } from "next-intl";
import {
  Field,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { SELECT_STYLE } from "./constants";
import type { PropertyForm } from "./types";

export function UnitInventoryFields({
  form,
  locked,
}: {
  form: PropertyForm;
  locked: boolean;
}) {
  const t = useTranslations("landlord.properties.form");
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <FieldSet className="space-y-4 border-t border-line pt-5">
      <FieldLegend className="text-xs font-semibold uppercase tracking-wider text-faint">
        {t("unitInventoryLegend")}
      </FieldLegend>
      <Field>
        <FieldLabel htmlFor="unit-listing-mode" className="text-sm">
          {t("unitListingModeLabel")} *
        </FieldLabel>
        <select
          id="unit-listing-mode"
          disabled={locked}
          className={SELECT_STYLE}
          {...register("unitListingMode", {
            required: t("unitListingModeRequired"),
          })}
        >
          <option value="">{t("unitListingModePlaceholder")}</option>
          <option value="SIMILAR">{t("unitListingModeSimilar")}</option>
          <option value="DIFFERENT">{t("unitListingModeDifferent")}</option>
        </select>
        <FieldError>{errors.unitListingMode?.message}</FieldError>
      </Field>
      <Field>
        <FieldLabel htmlFor="declared-unit-count" className="text-sm">
          {t("declaredUnitCountLabel")} *
        </FieldLabel>
        <Input
          id="declared-unit-count"
          type="number"
          min={1}
          step={1}
          className="h-10 rounded-none"
          {...register("declaredUnitCount", {
            required: t("unitInventoryRequired"),
            validate: (value) =>
              (Number.isInteger(Number(value)) && Number(value) >= 1) ||
              t("unitInventoryRequired"),
          })}
        />
        <FieldError>{errors.declaredUnitCount?.message}</FieldError>
      </Field>
    </FieldSet>
  );
}
