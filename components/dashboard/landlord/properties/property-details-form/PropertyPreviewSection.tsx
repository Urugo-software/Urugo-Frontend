import { Eye } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface PropertyPreviewSectionProps {
  isDifferentBuilding: boolean;
  isSimilarBuilding: boolean;
  onOpen: () => void;
}

export function PropertyPreviewSection({
  isDifferentBuilding,
  isSimilarBuilding,
  onOpen,
}: PropertyPreviewSectionProps) {
  const t = useTranslations("landlord.properties.form");

  return (
    <section
      className="space-y-3 border-t border-line pt-5"
      aria-label={t("livePreview")}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">
          {t("livePreview")}
        </h3>
        <Button
          type="button"
          variant="outline"
          onClick={onOpen}
          className="rounded-none"
        >
          <Eye aria-hidden="true" className="size-4" />
          {t("openFullPreview")}
        </Button>
      </div>
      <p className="text-sm text-body">
        {isDifferentBuilding
          ? t("differentUnitPreviewNote")
          : t("fullPreviewDescription")}
      </p>
      {isSimilarBuilding && (
        <p className="text-xs text-body">{t("similarPreviewEligibilityNote")}</p>
      )}
    </section>
  );
}
