import { useState } from "react";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  CUSTOM_COST_RESPONSIBILITY_VALUES,
  type CustomCostExpense,
  type CustomCostResponsibilityValue,
} from "@/types/properties";
import {
  MAX_COST_EXPENSE_NAME_LENGTH,
  validateCustomExpenseName,
} from "@/utils/property-amenities";
import { CustomExpenseRow } from "./CustomExpenseRow";

const RESPONSIBILITY_KEYS: Record<CustomCostResponsibilityValue, string> = {
  NOT_SPECIFIED: "notSpecified",
  INCLUDED_IN_RENT: "includedInRent",
  PAID_SEPARATELY: "paidSeparately",
  COVERED_BY_LANDLORD: "coveredByLandlord",
};

interface Props {
  customExpenses: CustomCostExpense[];
  onChange: (next: CustomCostExpense[]) => void;
  onDraftChange?: (draft: string) => void;
}

export function PropertyCustomExpensesField({ customExpenses, onChange, onDraftChange }: Props) {
  const t = useTranslations("landlord.properties.costResponsibilities");
  const [name, setName] = useState("");
  const [responsibility, setResponsibility] =
    useState<CustomCostResponsibilityValue>("NOT_SPECIFIED");
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const labelFor = (value: CustomCostResponsibilityValue) =>
    value === "NOT_SPECIFIED" ? t("notSpecified") : t(`values.${RESPONSIBILITY_KEYS[value]}`);

  const handleAdd = () => {
    const check = validateCustomExpenseName(
      name,
      customExpenses.map((item) => item.name),
    );
    if (!check.ok) {
      setErrorCode(check.code);
      return;
    }
    onChange([...customExpenses, { name: check.value, responsibility }]);
    setName("");
    onDraftChange?.("");
    setResponsibility("NOT_SPECIFIED");
    setErrorCode(null);
  };

  return (
    <div className="mt-4 space-y-3 border-t border-line/70 pt-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-faint">
        {t("custom.heading")}
      </p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_220px_auto]">
        <input
          id="custom-expense-name-input"
          type="text"
          value={name}
          maxLength={MAX_COST_EXPENSE_NAME_LENGTH + 5}
          aria-label={t("custom.nameLabel")}
          placeholder={t("custom.namePlaceholder")}
          onChange={(e) => {
            setName(e.target.value);
            onDraftChange?.(e.target.value);
            if (errorCode) setErrorCode(null);
          }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAdd(); } }}
          className="h-9 w-full border border-line bg-white px-3 text-sm text-ink outline-none focus:border-brand-blue"
        />
        <select
          aria-label={t("custom.responsibilityLabel")}
          value={responsibility}
          onChange={(e) => setResponsibility(e.target.value as CustomCostResponsibilityValue)}
          className="h-9 w-full border border-line bg-surface px-2.5 text-sm text-ink outline-none focus:border-brand-blue"
        >
          {CUSTOM_COST_RESPONSIBILITY_VALUES.map((option) => (
            <option key={option} value={option}>{labelFor(option)}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 border border-line bg-surface px-3 text-xs font-semibold text-ink hover:border-brand-blue hover:text-brand-blue"
        >
          <Plus aria-hidden="true" className="size-3.5" />
          {t("custom.add")}
        </button>
      </div>
      {errorCode && (
        <p role="alert" className="text-xs text-rose-700">
          {t(`custom.errors.${errorCode}`)}
        </p>
      )}
      {customExpenses.length > 0 && (
        <div className="space-y-2">
          {customExpenses.map((item, idx) => (
            <CustomExpenseRow
              key={item.name}
              item={item}
              onResponsibilityChange={(nextResp) => {
                const next = [...customExpenses];
                next[idx] = { ...item, responsibility: nextResp };
                onChange(next);
              }}
              onRemove={() => onChange(customExpenses.filter((_, i) => i !== idx))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
