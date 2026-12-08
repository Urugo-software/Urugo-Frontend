import { useMemo } from "react";
import { motion } from "framer-motion";
import { Building2, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import SectionLoading from "@/components/shared/SectionLoading";
import { useLandlordPropertyCollection, useLandlordPropertyUnits } from "@/hooks/query/landlord-properties.hooks";
import {
  isPropertyEligibleForOnboarding,
  isUnitEligibleForOnboarding,
  type OnboardingPropertyItem,
} from "@/utils/tenancy-onboarding";
import { OnboardingNavActions } from "./OnboardingNavActions";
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
        <h2 className="text-lg font-bold tracking-tight text-ink sm:text-xl">{t("title")}</h2>
        <p className="text-sm text-body">{t("subtitle")}</p>
      </div>

      {propertiesQuery.isLoading ? (
        <SectionLoading message={t("loadingProperties")} />
      ) : eligibleProperties.length === 0 ? (
        <EmptyStateBox icon={Building2} title={t("emptyTitle")} description={t("emptyDesc")} />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {eligibleProperties.map((property) => {
            const active = selectedProperty?.id === property.id;
            return (
              <motion.button
                key={property.id}
                type="button"
                whileTap={{ scale: 0.99 }}
                aria-pressed={active}
                onClick={() => onSelectProperty(property)}
                className={`flex cursor-pointer items-start justify-between gap-3 border p-4 text-left text-xs transition-colors ${
                  active ? "border-ink bg-surface/60" : "border-line bg-white hover:border-ink/40 hover:bg-surface/30"
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <p className="truncate font-bold text-ink">{property.name}</p>
                  <p className="truncate text-body">{property.address}, {property.city}</p>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
                    {property.mode === "MULTI_UNIT"
                      ? t("multiUnitTag", { mode: property.unitListingMode ?? "SIMILAR" })
                      : t("standaloneTag")}
                  </p>
                </div>
                {active && (
                  <span className="inline-flex size-5 shrink-0 items-center justify-center bg-ink text-white">
                    <Check aria-hidden="true" className="size-3" />
                  </span>
                )}
              </motion.button>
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

      <OnboardingNavActions
        backLabel={t("back")}
        onBack={onBack}
        primaryLabel={t("continueBtn")}
        onPrimary={onContinue}
        primaryDisabled={!canContinue}
      />
    </div>
  );
}
