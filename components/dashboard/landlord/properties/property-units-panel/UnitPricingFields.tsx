import { useTranslations } from "next-intl";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { DefaultValueToggle } from "./DefaultValueToggle";
import type { UnitDefaultToggle, UnitFieldChange, UnitFormState } from "./types";

interface UnitPricingFieldsProps {
  form: UnitFormState;
  isSimilar: boolean;
  onFieldChange: UnitFieldChange;
  onUseDefault: UnitDefaultToggle;
}

export function UnitPricingFields({
  form,
  isSimilar,
  onFieldChange,
  onUseDefault,
}: UnitPricingFieldsProps) {
  const tUnits = useTranslations("landlord.properties.units");

  return (
    <>
      <Field>
        <FieldLabel htmlFor="unit-rent">Monthly Rent (RWF)</FieldLabel>
        {isSimilar && (
          <DefaultValueToggle
            label={tUnits("useBuildingDefault")}
            checked={!form.defaultOverrideFields.includes("monthlyRent")}
            onChange={(checked) => onUseDefault("monthlyRent", checked)}
          />
        )}
        <Input
          id="unit-rent"
          type="number"
          min={1}
          value={form.monthlyRent}
          onChange={(event) => onFieldChange("monthlyRent", event.target.value)}
          placeholder="e.g., 250000"
          className="rounded-none"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="unit-deposit">Security Deposit (RWF)</FieldLabel>
        <Input
          id="unit-deposit"
          type="number"
          min={0}
          value={form.securityDeposit}
          onChange={(event) =>
            onFieldChange("securityDeposit", event.target.value)
          }
          className="rounded-none"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="unit-months">Initial Payment (months)</FieldLabel>
        <Input
          id="unit-months"
          type="number"
          min={1}
          value={form.initialPaymentMonths}
          onChange={(event) =>
            onFieldChange("initialPaymentMonths", event.target.value)
          }
          className="rounded-none"
        />
      </Field>
      <Field>
        <FieldLabel htmlFor="unit-available">Available From</FieldLabel>
        <Input
          id="unit-available"
          type="date"
          value={form.availableFrom}
          onChange={(event) =>
            onFieldChange("availableFrom", event.target.value)
          }
          className="rounded-none"
        />
      </Field>
    </>
  );
}
