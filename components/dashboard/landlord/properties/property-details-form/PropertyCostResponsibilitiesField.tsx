import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import {
  COST_EXPENSE_KEYS,
  COST_RESPONSIBILITY_VALUES,
  type CostExpenseKey,
  type CostResponsibilityValue,
} from "@/types/properties";
import type { PropertyForm } from "./types";

const EXPENSE_LABEL_KEYS: Record<CostExpenseKey, string> = {
  water: "water",
  electricity: "electricity",
  wifi: "wifi",
  security: "security",
  garbage_collection: "garbageCollection",
  parking: "parking",
  compound_maintenance: "compoundMaintenance",
};

const RESPONSIBILITY_LABEL_KEYS: Record<CostResponsibilityValue, string> = {
  INCLUDED_IN_RENT: "includedInRent",
  PAID_SEPARATELY: "paidSeparately",
  COVERED_BY_LANDLORD: "coveredByLandlord",
};

export function PropertyCostResponsibilitiesField({ form }: { form: PropertyForm }) {
  const t = useTranslations("landlord.properties.costResponsibilities");

  return (
    <FieldSet className="border-t border-line pt-5">
      <FieldLegend className="text-xs font-semibold uppercase tracking-wider text-faint">
        {t("legend")}
      </FieldLegend>
      <p className="mb-3 text-sm text-body">{t("helper")}</p>
      <Controller
        control={form.control}
        name="costResponsibilities"
        render={({ field }) => {
          const current = field.value ?? {};
          return (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {COST_EXPENSE_KEYS.map((key) => {
                const selectId = `cost-responsibility-${key}`;
                return (
                  <div
                    key={key}
                    className="flex flex-col gap-1.5 border border-line bg-white p-3"
                  >
                    <label
                      htmlFor={selectId}
                      className="text-sm font-medium text-ink"
                    >
                      {t(`expenses.${EXPENSE_LABEL_KEYS[key]}`)}
                    </label>
                    <select
                      id={selectId}
                      value={current[key] ?? ""}
                      onChange={(event) => {
                        const next = { ...current };
                        const value = event.target.value as CostResponsibilityValue | "";
                        if (value) next[key] = value;
                        else delete next[key];
                        field.onChange(next);
                      }}
                      className="h-9 w-full border border-line bg-surface px-2.5 text-sm text-ink outline-none focus:border-brand-blue"
                    >
                      <option value="">{t("notSpecified")}</option>
                      {COST_RESPONSIBILITY_VALUES.map((option) => (
                        <option key={option} value={option}>
                          {t(`values.${RESPONSIBILITY_LABEL_KEYS[option]}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          );
        }}
      />
    </FieldSet>
  );
}
