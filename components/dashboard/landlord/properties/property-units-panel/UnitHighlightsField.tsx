import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AddUnitHighlight } from "./AddUnitHighlight";
import { DefaultValueToggle } from "./DefaultValueToggle";
import type { UnitDefaultToggle, UnitFieldChange, UnitFormState } from "./types";

interface UnitHighlightsFieldProps {
  form: UnitFormState;
  isSimilar: boolean;
  onFieldChange: UnitFieldChange;
  onUseDefault: UnitDefaultToggle;
}

export function UnitHighlightsField({
  form,
  isSimilar,
  onFieldChange,
  onUseDefault,
}: UnitHighlightsFieldProps) {
  const tUnits = useTranslations("landlord.properties.units");

  return (
    <Field className="sm:col-span-2">
      <FieldLabel>Unit highlights (up to 10)</FieldLabel>
      {isSimilar && (
        <DefaultValueToggle
          label={tUnits("useBuildingDefault")}
          checked={!form.defaultOverrideFields.includes("highlights")}
          onChange={(checked) => onUseDefault("highlights", checked)}
        />
      )}
      <div className="space-y-2">
        {form.highlights.map((highlight, index) => (
          <div key={`${index}-${highlight}`} className="flex gap-2">
            <Input
              maxLength={120}
              value={highlight}
              onChange={(event) =>
                onFieldChange(
                  "highlights",
                  form.highlights.map((item, itemIndex) =>
                    itemIndex === index ? event.target.value : item,
                  ),
                )
              }
              className="rounded-none"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                onFieldChange(
                  "highlights",
                  form.highlights.filter((_, itemIndex) => itemIndex !== index),
                )
              }
            >
              Remove
            </Button>
          </div>
        ))}
        {form.highlights.length < 10 && (
          <AddUnitHighlight
            onAdd={(value) =>
              onFieldChange("highlights", [...form.highlights, value])
            }
          />
        )}
      </div>
    </Field>
  );
}
