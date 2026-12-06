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
    <div className="space-y-3 border-t border-line pt-5">
      <h3 className="text-sm font-bold text-ink">{t("unitsHeading", { property: propertyName })}</h3>
      {isLoading ? (
        <SectionLoading message={t("loadingUnits")} />
      ) : units.length === 0 ? (
        <p className="border border-amber-200 bg-amber-50/60 p-4 text-xs text-amber-950">{t("noEligibleUnits")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {units.map((unit) => {
            const active = selectedUnit?.id === unit.id;
            return (
              <button
                key={unit.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectUnit(unit)}
                className={`flex items-center justify-between border p-3.5 text-left text-xs ${
                  active ? "border-ink bg-surface/60" : "border-line bg-white hover:bg-surface/30"
                }`}
              >
                <div>
                  <p className="font-bold text-ink">{unit.displayName || t("unnamedUnit")}</p>
                  <p className="text-faint">{unit.isPublished ? t("unitPublic") : t("unitPrivate")}</p>
                </div>
                {unit.monthlyRent ? (
                  <span className="font-ibm font-bold text-ink">{formatRwfLocalized(unit.monthlyRent, locale)}</span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
