import { useTranslations } from "next-intl";
import { Field, FieldLabel } from "@/components/ui/field";
import type { PropertyForm } from "./types";

export function PropertyDescriptionField({ form }: { form: PropertyForm }) {
  const t = useTranslations("landlord.properties.form");

  return (
    <Field className="sm:col-span-2">
      <FieldLabel htmlFor="property-description" className="text-sm">
        {t("descriptionLabel")}
      </FieldLabel>
      <textarea
        id="property-description"
        rows={3}
        placeholder={t("descriptionPlaceholder")}
        className="w-full rounded-none border border-input bg-white p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"
        {...form.register("description")}
      />
    </Field>
  );
}
