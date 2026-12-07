import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AddHighlightRow } from "./AddHighlightRow";
import type { PropertyForm } from "./types";

export function PropertyHighlightsField({ form }: { form: PropertyForm }) {
  const t = useTranslations("landlord.properties.form");

  return (
    <Controller
      control={form.control}
      name="highlights"
      render={({ field }) => (
        <Field className="sm:col-span-2">
          <FieldLabel className="text-sm">{t("highlightsLabel")}</FieldLabel>
          <div className="space-y-2">
            {field.value.map((highlight, index) => (
              <div
                key={`${index}-${highlight}`}
                className="flex items-center gap-2"
              >
                <Input
                  value={highlight}
                  maxLength={120}
                  className="h-10 rounded-none"
                  onChange={(event) =>
                    field.onChange(
                      field.value.map((item, itemIndex) =>
                        itemIndex === index ? event.target.value : item,
                      ),
                    )
                  }
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    field.onChange(
                      field.value.filter(
                        (_, itemIndex) => itemIndex !== index,
                      ),
                    )
                  }
                >
                  {t("removeHighlight")}
                </Button>
              </div>
            ))}
            {field.value.length < 10 && (
              <AddHighlightRow
                onAdd={(value) => field.onChange([...field.value, value])}
                label={t("addHighlight")}
              />
            )}
          </div>
        </Field>
      )}
    />
  );
}
