import { useTranslations } from "next-intl";
import type { PropertyPreviewValues } from "./types";

export function PropertyPreviewSidebar({
  values,
  isMultiUnit,
}: {
  values: PropertyPreviewValues;
  isMultiUnit: boolean;
}) {
  const t = useTranslations("landlord.properties.form");

  return (
    <aside className="h-fit space-y-4 border border-line p-5 shadow-sm">
      <p className="text-xl font-bold text-brand">
        {isMultiUnit
          ? t("priceAfterUnitSetup")
          : `${Number(values.expectedRent) > 0 ? Number(values.expectedRent).toLocaleString() : "—"} RWF`}{" "}
        <span className="text-sm font-normal text-faint">
          / {t("previewMonth")}
        </span>
      </p>
      <p className="text-sm text-body">
        {t("previewMoveInCost")}:{" "}
        {Number(values.securityDeposit) > 0
          ? `${Number(values.securityDeposit).toLocaleString()} RWF`
          : "—"}
      </p>
      <div className="space-y-2 border-t border-line pt-4">
        <p className="font-semibold text-ink">{t("previewContactLandlord")}</p>
        <div className="w-full border border-line bg-surface px-4 py-2 text-center text-sm text-faint">
          {t("previewInquiryAction")}
        </div>
        <div className="w-full border border-line bg-surface px-4 py-2 text-center text-sm text-faint">
          {t("previewViewingAction")}
        </div>
      </div>
    </aside>
  );
}
