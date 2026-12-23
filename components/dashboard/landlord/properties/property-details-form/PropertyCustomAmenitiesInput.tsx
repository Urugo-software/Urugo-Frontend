import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  MAX_AMENITY_LENGTH,
  validateCustomAmenity,
} from "@/utils/property-amenities";

interface Props {
  allAmenities: string[];
  customAmenities: string[];
  onChange: (next: string[]) => void;
  onDraftChange?: (draft: string) => void;
}

export function PropertyCustomAmenitiesInput({
  allAmenities,
  customAmenities,
  onChange,
  onDraftChange,
}: Props) {
  const t = useTranslations("landlord.properties.form");
  const [draft, setDraft] = useState("");
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const addCustom = () => {
    const check = validateCustomAmenity(draft, allAmenities);
    if (!check.ok) {
      setErrorCode(check.code);
      return;
    }
    onChange([...allAmenities, check.value]);
    setDraft("");
    onDraftChange?.("");
    setErrorCode(null);
  };

  return (
    <div className="space-y-2 border-t border-line/70 pt-3">
      <label htmlFor="custom-amenity-input" className="block text-xs font-medium text-ink">
        {t("customAmenityLabel")}
      </label>
      <div className="flex gap-2">
        <input
          id="custom-amenity-input"
          type="text"
          value={draft}
          maxLength={MAX_AMENITY_LENGTH + 5}
          placeholder={t("customAmenityPlaceholder")}
          onChange={(e) => {
            setDraft(e.target.value);
            onDraftChange?.(e.target.value);
            if (errorCode) setErrorCode(null);
          }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addCustom(); } }}
          className="h-9 min-w-0 flex-1 border border-line bg-white px-3 text-sm text-ink outline-none focus:border-brand-blue"
        />
        <button
          type="button"
          onClick={addCustom}
          className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-line bg-surface px-3 text-xs font-semibold text-ink hover:border-brand-blue hover:text-brand-blue"
        >
          <Plus aria-hidden="true" className="size-3.5" />
          {t("customAmenityAdd")}
        </button>
      </div>
      {errorCode && (
        <p role="alert" className="text-xs text-rose-700">
          {t(`customAmenityErrors.${errorCode}`)}
        </p>
      )}
      {customAmenities.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {customAmenities.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 border border-brand-blue/40 bg-brand-tint/60 px-2.5 py-1 text-xs font-medium text-brand-blue"
            >
              <span>{item}</span>
              <button
                type="button"
                aria-label={t("customAmenityRemove", { name: item })}
                onClick={() => onChange(allAmenities.filter((v) => v !== item))}
                className="cursor-pointer hover:text-ink"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
