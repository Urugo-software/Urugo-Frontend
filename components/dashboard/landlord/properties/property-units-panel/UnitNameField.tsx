import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { UnitFieldChange, UnitFormState } from "./types";

export function UnitNameField({
  form,
  onFieldChange,
}: {
  form: UnitFormState;
  onFieldChange: UnitFieldChange;
}) {
  return (
    <Field className="sm:col-span-2">
      <FieldLabel htmlFor="unit-name">Unit Display Name *</FieldLabel>
      <Input
        id="unit-name"
        value={form.displayName}
        onChange={(event) => onFieldChange("displayName", event.target.value)}
        placeholder="e.g., Apt 2B"
        className="rounded-none"
      />
    </Field>
  );
}
