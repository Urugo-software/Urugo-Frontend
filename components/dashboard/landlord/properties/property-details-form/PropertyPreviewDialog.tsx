import { Building2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { PropertyPreviewContent } from "./PropertyPreviewContent";
import type { PropertyPreviewValues } from "./types";

interface PropertyPreviewDialogProps {
  open: boolean;
  onClose: () => void;
  values: PropertyPreviewValues;
  isMultiUnit: boolean;
  isDifferentBuilding: boolean;
}

export function PropertyPreviewDialog({
  open,
  onClose,
  values,
  isMultiUnit,
  isDifferentBuilding,
}: PropertyPreviewDialogProps) {
  const t = useTranslations("landlord.properties.form");

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={t("livePreview")}
      description={t("previewOnlyNotice")}
      maxWidthClassName="max-w-7xl"
      footer={
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="rounded-none"
        >
          {t("closePreview")}
        </Button>
      }
    >
      {isDifferentBuilding ? (
        <div className="mx-auto max-w-2xl space-y-3 py-12 text-center">
          <Building2 className="mx-auto size-10 text-brand" aria-hidden="true" />
          <h2 className="text-xl font-bold text-ink">
            {values.name?.trim() || t("propertyNamePlaceholder")}
          </h2>
          <p className="text-sm text-body">{t("differentUnitPreviewNote")}</p>
        </div>
      ) : (
        <PropertyPreviewContent values={values} isMultiUnit={isMultiUnit} />
      )}
    </ModalDialog>
  );
}
