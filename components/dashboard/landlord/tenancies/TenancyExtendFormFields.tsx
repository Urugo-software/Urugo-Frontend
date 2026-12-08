import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const PRESET_MONTHS = [3, 6, 12] as const;

export interface TenancyExtendFormFieldsProps {
  endDate: string;
  minEndDate: string;
  graceDays: string;
  notes: string;
  isSubmitting?: boolean;
  onEndDateChange: (value: string) => void;
  onGraceDaysChange: (value: string) => void;
  onNotesChange: (value: string) => void;
  onApplyPreset: (months: number) => void;
}

export function TenancyExtendFormFields({
  endDate,
  minEndDate,
  graceDays,
  notes,
  isSubmitting = false,
  onEndDateChange,
  onGraceDaysChange,
  onNotesChange,
  onApplyPreset,
}: TenancyExtendFormFieldsProps) {
  const t = useTranslations("landlord.tenancies.extend");

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="extend-lease-end-date" className="text-xs font-semibold text-ink">
            {t("newEndDateLabel")}
          </Label>
          <div className="flex items-center gap-1.5">
            {PRESET_MONTHS.map((months) => (
              <Button
                key={months}
                type="button"
                size="sm"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => onApplyPreset(months)}
                className="h-7 cursor-pointer rounded-none px-2 text-[11px] font-semibold"
              >
                {t("presetMonths", { months })}
              </Button>
            ))}
          </div>
        </div>
        <Input
          id="extend-lease-end-date"
          type="date"
          min={minEndDate}
          value={endDate}
          disabled={isSubmitting}
          onChange={(e) => onEndDateChange(e.target.value)}
          className="h-10 rounded-none border-line"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="extend-lease-grace-days" className="text-xs font-semibold text-ink">
          {t("graceDaysLabel")}
        </Label>
        <Input
          id="extend-lease-grace-days"
          type="number"
          min={0}
          max={365}
          value={graceDays}
          disabled={isSubmitting}
          onChange={(e) => onGraceDaysChange(e.target.value)}
          className="h-10 rounded-none border-line"
        />
      </div>

      <label className="block space-y-1.5 text-xs font-semibold text-ink">
        <span>{t("notesLabel")}</span>
        <textarea
          rows={3}
          maxLength={1000}
          value={notes}
          disabled={isSubmitting}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder={t("notesPlaceholder")}
          className="w-full rounded-none border border-line bg-white p-2.5 text-xs font-normal text-ink outline-none focus:border-ink"
        />
      </label>
    </div>
  );
}
