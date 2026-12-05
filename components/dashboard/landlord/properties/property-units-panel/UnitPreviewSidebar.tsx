import { useTranslations } from "next-intl";
import { formatRwf } from "@/utils/format";
import type { UnitFormState } from "./types";

export function UnitPreviewSidebar({ form }: { form: UnitFormState }) {
  const tUnits = useTranslations("landlord.properties.units");

  return (
    <aside className="h-fit space-y-4 border border-line p-5 shadow-sm">
      <p className="text-xl font-bold text-brand">
        {form.monthlyRent && Number(form.monthlyRent) > 0
          ? formatRwf(Number(form.monthlyRent))
          : tUnits("rentPlaceholder")}{" "}
        <span className="text-sm font-normal text-faint">
          / {tUnits("perMonth")}
        </span>
      </p>
      <dl className="space-y-2 border-t border-line pt-4 text-sm text-body">
        <div className="flex justify-between gap-3">
          <dt>{tUnits("previewDeposit")}</dt>
          <dd>{formatRwf(Number(form.securityDeposit) || 0)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>{tUnits("previewInitialPaymentMonths")}</dt>
          <dd>{form.initialPaymentMonths}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt>{tUnits("previewAvailableFrom")}</dt>
          <dd>{form.availableFrom || "—"}</dd>
        </div>
      </dl>
      <div className="space-y-2 border-t border-line pt-4">
        <p className="font-semibold text-ink">{tUnits("previewContact")}</p>
        <div className="w-full border border-line bg-surface px-4 py-2 text-center text-sm text-faint">
          {tUnits("previewInquiryAction")}
        </div>
        <div className="w-full border border-line bg-surface px-4 py-2 text-center text-sm text-faint">
          {tUnits("previewViewingAction")}
        </div>
      </div>
    </aside>
  );
}
