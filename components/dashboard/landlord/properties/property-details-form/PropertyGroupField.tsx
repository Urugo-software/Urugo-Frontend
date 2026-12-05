import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { SELECT_STYLE } from "./constants";
import type { PropertyForm, PropertyGroupOption } from "./types";

interface PropertyGroupFieldProps {
  form: PropertyForm;
  groups: PropertyGroupOption[];
  onCreateGroup: () => void;
}

export function PropertyGroupField({
  form,
  groups,
  onCreateGroup,
}: PropertyGroupFieldProps) {
  const t = useTranslations("landlord.properties.form");

  return (
    <Field>
      <FieldLabel htmlFor="property-group" className="text-sm">
        {t("propertyGroupLabel")}
      </FieldLabel>
      <Controller
        control={form.control}
        name="groupId"
        render={({ field }) => (
          <select
            id="property-group"
            value={field.value}
            className={SELECT_STYLE}
            onChange={(event) => {
              if (event.target.value === "__new__") {
                onCreateGroup();
                return;
              }
              field.onChange(event.target.value);
            }}
          >
            <option value="">{t("noGroupOption")}</option>
            {groups.map((group) => (
              <option key={group.id} value={group.id}>
                {group.name}
              </option>
            ))}
            <option value="__new__">{t("createNewGroupOption")}</option>
          </select>
        )}
      />
      <FieldError>{form.formState.errors.groupId?.message}</FieldError>
    </Field>
  );
}
