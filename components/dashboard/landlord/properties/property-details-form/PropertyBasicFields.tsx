import { useTranslations } from "next-intl";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import type { LandlordServiceMode } from "@/types/landlord";
import { PropertyCapacityFields } from "./PropertyCapacityFields";
import { PropertyDescriptionField } from "./PropertyDescriptionField";
import { PropertyGroupField } from "./PropertyGroupField";
import { PropertyHighlightsField } from "./PropertyHighlightsField";
import { PropertyLocationFields } from "./PropertyLocationFields";
import { PropertyNameField } from "./PropertyNameField";
import { PropertyPricingFields } from "./PropertyPricingFields";
import { PropertyTypeFields } from "./PropertyTypeFields";
import type { PropertyForm, PropertyGroupOption } from "./types";

interface PropertyBasicFieldsProps {
  form: PropertyForm;
  isMultiUnit: boolean;
  isDifferentBuilding: boolean;
  isSimilarBuilding: boolean;
  serviceMode: LandlordServiceMode;
  groups: PropertyGroupOption[];
  onCreateGroup: () => void;
}

export function PropertyBasicFields({
  form,
  isMultiUnit,
  isDifferentBuilding,
  isSimilarBuilding,
  serviceMode,
  groups,
  onCreateGroup,
}: PropertyBasicFieldsProps) {
  const t = useTranslations("landlord.properties.form");

  return (
    <FieldSet className="space-y-4">
      <FieldLegend className="text-xs font-semibold uppercase tracking-wider text-faint">
        {t("basicInfoLegend")}
      </FieldLegend>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <PropertyNameField form={form} isMultiUnit={isMultiUnit} />
        {!isDifferentBuilding && <PropertyHighlightsField form={form} />}
        <PropertyTypeFields
          form={form}
          isMultiUnit={isMultiUnit}
          isDifferentBuilding={isDifferentBuilding}
        />
        <PropertyLocationFields form={form} />
        <PropertyPricingFields
          form={form}
          isMultiUnit={isMultiUnit}
          isSimilarBuilding={isSimilarBuilding}
        />
        <PropertyCapacityFields
          form={form}
          isMultiUnit={isMultiUnit}
          isDifferentBuilding={isDifferentBuilding}
        />
        {serviceMode === "managed" && (
          <PropertyGroupField
            form={form}
            groups={groups}
            onCreateGroup={onCreateGroup}
          />
        )}
        {!isDifferentBuilding && <PropertyDescriptionField form={form} />}
      </div>
    </FieldSet>
  );
}
