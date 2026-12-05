import { useTranslations } from "next-intl";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { DefaultValueToggle } from "./DefaultValueToggle";
import type { UnitDefaultToggle, UnitFieldChange, UnitFormState } from "./types";

interface UnitIdentityFieldsProps {
  form: UnitFormState;
  isSimilar: boolean;
  onFieldChange: UnitFieldChange;
  onUseDefault: UnitDefaultToggle;
}

export function UnitIdentityFields({
  form,
  isSimilar,
  onFieldChange,
  onUseDefault,
}: UnitIdentityFieldsProps) {
  const tUnits = useTranslations("landlord.properties.units");

  return (
    <>
      <Field>
        <FieldLabel htmlFor="unit-type">Unit Type</FieldLabel>
        {isSimilar && (
          <DefaultValueToggle
            label={tUnits("useBuildingDefault")}
            checked={!form.defaultOverrideFields.includes("unitType")}
            onChange={(checked) => onUseDefault("unitType", checked)}
          />
        )}
        <Input
          id="unit-type"
          value={form.unitType}
          onChange={(event) => onFieldChange("unitType", event.target.value)}
          placeholder="e.g., 2BR Apartment"
          className="rounded-none"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="unit-floor">Floor</FieldLabel>
        <Input
          id="unit-floor"
          value={form.floor}
          onChange={(event) => onFieldChange("floor", event.target.value)}
          placeholder="e.g., 2"
          className="rounded-none"
        />
      </Field>
    </>
  );
}
