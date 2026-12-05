import { useTranslations } from "next-intl";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { DefaultValueToggle } from "./DefaultValueToggle";
import type { UnitDefaultToggle, UnitFieldChange, UnitFormState } from "./types";

interface UnitCapacityFieldsProps {
  form: UnitFormState;
  isSimilar: boolean;
  onFieldChange: UnitFieldChange;
  onUseDefault: UnitDefaultToggle;
}

export function UnitCapacityFields({
  form,
  isSimilar,
  onFieldChange,
  onUseDefault,
}: UnitCapacityFieldsProps) {
  const tUnits = useTranslations("landlord.properties.units");

  return (
    <>
      <Field>
        <FieldLabel htmlFor="unit-bedrooms">Bedrooms</FieldLabel>
        {isSimilar && (
          <DefaultValueToggle
            label={tUnits("useBuildingDefault")}
            checked={!form.defaultOverrideFields.includes("bedrooms")}
            onChange={(checked) => onUseDefault("bedrooms", checked)}
          />
        )}
        <Input
          id="unit-bedrooms"
          type="number"
          min={0}
          value={form.bedrooms}
          onChange={(event) => onFieldChange("bedrooms", event.target.value)}
          className="rounded-none"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="unit-bathrooms">Bathrooms</FieldLabel>
        {isSimilar && (
          <DefaultValueToggle
            label={tUnits("useBuildingDefault")}
            checked={!form.defaultOverrideFields.includes("bathrooms")}
            onChange={(checked) => onUseDefault("bathrooms", checked)}
          />
        )}
        <Input
          id="unit-bathrooms"
          type="number"
          min={0}
          value={form.bathrooms}
          onChange={(event) => onFieldChange("bathrooms", event.target.value)}
          className="rounded-none"
        />
      </Field>
      <Field className="sm:col-span-2">
        <FieldLabel htmlFor="unit-desc">Description</FieldLabel>
        {isSimilar && (
          <DefaultValueToggle
            label={tUnits("useBuildingDefault")}
            checked={!form.defaultOverrideFields.includes("description")}
            onChange={(checked) => onUseDefault("description", checked)}
          />
        )}
        <textarea
          id="unit-desc"
          rows={2}
          value={form.description}
          onChange={(event) =>
            onFieldChange("description", event.target.value)
          }
          className="w-full rounded-none border border-input bg-white p-2.5 text-sm"
        />
      </Field>
    </>
  );
}
