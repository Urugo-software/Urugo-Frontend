import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import SectionLoading from "@/components/shared/SectionLoading";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";

interface OnboardingUnitPickerProps {
  propertyName: string;
  units: PropertyUnitDto[];
  selectedUnit: PropertyUnitDto | null;
  isLoading: boolean;
  onSelectUnit: (unit: PropertyUnitDto) => void;
}

export function OnboardingUnitPicker({
  propertyName,
  units,
  selectedUnit,
  isLoading,
  onSelectUnit,
}: OnboardingUnitPickerProps) {
  const t = useTranslations("landlord.renters.onboarding.propertyStep");
  const locale = useLocale() as AppLocale;

  return (
    <div className="space-y-3 border-t border-line pt-6">
      <h3 className="text-sm font-bold text-ink">{t("unitsHeading", { property: propertyName })}</h3>
      {isLoading ? (
        <SectionLoading message={t("loadingUnits")} />
      ) : units.length === 0 ? (
        <p className="border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-950">{t("noEligibleUnits")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {units.map((unit) => {
            const active = selectedUnit?.id === unit.id;
            return (
              <motion.button
                key={unit.id}
                type="button"
                whileTap={{ scale: 0.99 }}
                aria-pressed={active}
                onClick={() => onSelectUnit(unit)}
                className={`flex cursor-pointer items-center justify-between gap-3 border p-4 text-left text-xs transition-colors ${
                  active ? "border-ink bg-surface/60" : "border-line bg-white hover:border-ink/40 hover:bg-surface/30"
                }`}
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate font-bold text-ink">{unit.displayName || t("unnamedUnit")}</p>
                  <p className="text-faint">{unit.isPublished ? t("unitPublic") : t("unitPrivate")}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {unit.monthlyRent ? (
                    <span className="font-ibm font-bold text-ink">{formatRwfLocalized(unit.monthlyRent, locale)}</span>
                  ) : null}
                  {active && (
                    <span className="inline-flex size-5 items-center justify-center bg-ink text-white">
                      <Check aria-hidden="true" className="size-3" />
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}
