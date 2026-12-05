import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { UnitPreviewContent } from "./UnitPreviewContent";
import type { UnitFormState, UnitPanelParent } from "./types";

interface UnitPreviewDialogProps {
  open: boolean;
  form: UnitFormState;
  parent: UnitPanelParent;
  onClose: () => void;
}

export function UnitPreviewDialog({
  open,
  form,
  parent,
  onClose,
}: UnitPreviewDialogProps) {
  const tUnits = useTranslations("landlord.properties.units");

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={tUnits("previewHeading")}
      description={tUnits("previewOnlyNotice")}
      maxWidthClassName="max-w-7xl"
      footer={
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="rounded-none"
        >
          {tUnits("closePreview")}
        </Button>
      }
    >
      <UnitPreviewContent form={form} parent={parent} />
    </ModalDialog>
  );
}
