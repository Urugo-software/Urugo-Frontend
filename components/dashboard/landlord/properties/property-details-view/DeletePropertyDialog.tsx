import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import type { LandlordPropertyItem } from "@/types/landlord";

interface DeletePropertyDialogProps {
  open: boolean;
  property: LandlordPropertyItem;
  isPending: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeletePropertyDialog({
  open,
  property,
  isPending,
  isDeleting,
  onClose,
  onConfirm,
}: DeletePropertyDialogProps) {
  const t = useTranslations("landlord.properties.details");

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      variant="alert"
      title={t("deleteDialogTitle")}
      description={t(
        property.hasUnits ? "deleteBuildingDialogDesc" : "deleteDialogDesc",
        { name: property.name },
      )}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="cursor-pointer rounded-none"
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending}
            className="cursor-pointer rounded-none"
          >
            {isDeleting ? t("deletingProperty") : t("confirmDelete")}
          </Button>
        </>
      }
    >
      <p className="text-xs text-body">
        {property.hasUnits ? (
          t("deleteBuildingDialogHint")
        ) : (
          <>
            {t("deleteDialogHintBefore")}
            <strong>{t("deleteDialogPause")}</strong>
            {t("deleteDialogOr")}
            <strong>{t("deleteDialogArchive")}</strong>
            {t("deleteDialogHintAfter")}
          </>
        )}
      </p>
    </ModalDialog>
  );
}
