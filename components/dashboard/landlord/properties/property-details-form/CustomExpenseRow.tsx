import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  CUSTOM_COST_RESPONSIBILITY_VALUES,
  type CustomCostExpense,
  type CustomCostResponsibilityValue,
} from "@/types/properties";

const RESPONSIBILITY_KEYS: Record<CustomCostResponsibilityValue, string> = {
  NOT_SPECIFIED: "notSpecified",
  INCLUDED_IN_RENT: "includedInRent",
  PAID_SEPARATELY: "paidSeparately",
  COVERED_BY_LANDLORD: "coveredByLandlord",
};

interface Props {
  item: CustomCostExpense;
  onResponsibilityChange: (value: CustomCostResponsibilityValue) => void;
  onRemove: () => void;
}

export function CustomExpenseRow({
  item,
  onResponsibilityChange,
  onRemove,
}: Props) {
  const t = useTranslations("landlord.properties.costResponsibilities");
  const labelFor = (value: CustomCostResponsibilityValue) =>
    value === "NOT_SPECIFIED" ? t("notSpecified") : t(`values.${RESPONSIBILITY_KEYS[value]}`);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border border-line bg-white px-3 py-2 text-sm">
      <span className="font-medium text-ink">{item.name}</span>
      <div className="flex items-center gap-2">
        <select
          aria-label={t("custom.responsibilityFor", { name: item.name })}
          value={item.responsibility}
          onChange={(e) =>
            onResponsibilityChange(e.target.value as CustomCostResponsibilityValue)
          }
          className="h-8 border border-line bg-surface px-2 text-xs text-ink outline-none focus:border-brand-blue"
        >
          {CUSTOM_COST_RESPONSIBILITY_VALUES.map((option) => (
            <option key={option} value={option}>
              {labelFor(option)}
            </option>
          ))}
        </select>
        <button
          type="button"
          aria-label={t("custom.remove", { name: item.name })}
          onClick={onRemove}
          className="inline-flex size-8 cursor-pointer items-center justify-center border border-line text-body hover:border-rose-300 hover:text-rose-700"
        >
          <Trash2 aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </div>
  );
}
