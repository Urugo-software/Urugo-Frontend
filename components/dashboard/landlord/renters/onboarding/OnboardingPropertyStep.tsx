import { useMemo } from "react";
import { ArrowLeft, ArrowRight, Building2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import { useLandlordPropertyCollection, useLandlordPropertyUnits } from "@/hooks/query/landlord-properties.hooks";
import {
  isPropertyEligibleForOnboarding,
  isUnitEligibleForOnboarding,
  type OnboardingPropertyItem,
} from "@/utils/tenancy-onboarding";
import { OnboardingUnitPicker } from "./OnboardingUnitPicker";

interface OnboardingPropertyStepProps {
  selectedProperty: OnboardingPropertyItem | null;
  selectedUnit: PropertyUnitDto | null;
  onSelectProperty: (property: OnboardingPropertyItem | null) => void;
  onSelectUnit: (unit: PropertyUnitDto | null) => void;
  onBack: () => void;
  onContinue: () => void;
}

export function OnboardingPropertyStep({
  selectedProperty,
  selectedUnit,
  onSelectProperty,
  onSelectUnit,
  onBack,
  onContinue,
}: OnboardingPropertyStepProps) {
  const t = useTranslations("landlord.renters.onboarding.propertyStep");
  const propertiesQuery = useLandlordPropertyCollection(true);
  const isMultiUnit = selectedProperty?.mode === "MULTI_UNIT";
  const unitsQuery = useLandlordPropertyUnits(selectedProperty?.id ?? "", Boolean(isMultiUnit));

  const eligibleProperties = useMemo(
    () => (propertiesQuery.data ?? []).filter(isPropertyEligibleForOnboarding),
    [propertiesQuery.data],
  );
  const eligibleUnits = useMemo(
    () => (unitsQuery.data ?? []).filter(isUnitEligibleForOnboarding),
    [unitsQuery.data],
  );
  const canContinue = Boolean(selectedProperty) && (!isMultiUnit || Boolean(selectedUnit));

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-ink">{t("title")}</h2>
        <p className="text-sm text-body">{t("subtitle")}</p>
      </div>

      {propertiesQuery.isLoading ? (
        <SectionLoading message={t("loadingProperties")} />
      ) : eligibleProperties.length === 0 ? (
        <EmptyStateBox icon={Building2} title={t("emptyTitle")} description={t("emptyDesc")} />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {eligibleProperties.map((property) => {
            const active = selectedProperty?.id === property.id;
            return (
              <button
                key={property.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectProperty(property)}
                className={`space-y-1 border p-4 text-left text-xs transition-colors ${
                  active ? "border-ink bg-surface/60" : "border-line bg-white hover:bg-surface/30"
                }`}
              >
                <p className="font-bold text-ink">{property.name}</p>
                <p className="text-body">{property.address}, {property.city}</p>
                <p className="text-[11px] font-medium uppercase text-faint">
                  {property.mode === "MULTI_UNIT"
                    ? t("multiUnitTag", { mode: property.unitListingMode ?? "SIMILAR" })
                    : t("standaloneTag")}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {isMultiUnit && selectedProperty && (
        <OnboardingUnitPicker
          propertyName={selectedProperty.name}
          units={eligibleUnits}
          selectedUnit={selectedUnit}
          isLoading={unitsQuery.isLoading}
          onSelectUnit={onSelectUnit}
        />
      )}

      <div className="flex items-center justify-between border-t border-line pt-5">
        <Button type="button" variant="outline" onClick={onBack} className="h-9 gap-1.5 rounded-none text-xs">
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          <span>{t("back")}</span>
        </Button>
        <Button type="button" disabled={!canContinue} onClick={onContinue} className="h-9 gap-1.5 rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black disabled:opacity-50">
          <span>{t("continueBtn")}</span>
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
