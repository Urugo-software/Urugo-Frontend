import { useTranslations } from "next-intl";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { STRUCTURE_OPTIONS } from "./constants";

export function PropertyStructureField({
  isMultiUnit,
  onSelect,
}: {
  isMultiUnit: boolean;
  onSelect: (hasUnits: boolean) => void;
}) {
  const t = useTranslations("landlord.properties.form");

  return (
    <FieldSet>
      <FieldLegend className="text-xs font-semibold uppercase tracking-wider text-faint">
        {t("structureLegend")}
      </FieldLegend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {STRUCTURE_OPTIONS.map(
          ({ hasUnits, titleKey, descriptionKey, icon: Icon }) => {
            const selected = isMultiUnit === hasUnits;
            return (
              <button
                key={titleKey}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(hasUnits)}
                className={cn(
                  "flex cursor-pointer flex-col items-start gap-1.5 border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue",
                  selected
                    ? "border-brand-blue bg-brand-tint/50"
                    : "border-line bg-white hover:bg-surface/60",
                )}
              >
                <div className="flex items-center gap-2">
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      "size-4",
                      selected ? "text-brand-blue" : "text-faint",
                    )}
                  />
                  <span className="text-sm font-bold text-ink">
                    {t(titleKey)}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-body">
                  {t(descriptionKey)}
                </p>
              </button>
            );
          },
        )}
      </div>
    </FieldSet>
  );
}
