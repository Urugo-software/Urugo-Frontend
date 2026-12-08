import { useTranslations } from "next-intl";
import type { LandlordRenterLeaseStatus } from "@/api/landlord-renters.api";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { isClosingLeaseTransition } from "@/utils/landlord-tenancies";

interface TenancyStatusConfirmModalProps {
  targetStatus: LandlordRenterLeaseStatus | null;
  renterName: string;
  notes: string;
  isSubmitting: boolean;
  onNotesChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
}

export function TenancyStatusConfirmModal({
  targetStatus,
  renterName,
  notes,
  isSubmitting,
  onNotesChange,
  onClose,
  onConfirm,
}: TenancyStatusConfirmModalProps) {
  const t = useTranslations("landlord.tenancies.lifecycle");
  const isClosing = targetStatus ? isClosingLeaseTransition(targetStatus) : false;

  return (
    <ModalDialog
      open={Boolean(targetStatus)}
      onClose={onClose}
      title={targetStatus ? t(`confirm.${targetStatus}.title`) : ""}
      description={targetStatus ? t(`confirm.${targetStatus}.desc`, { name: renterName }) : ""}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onClose}
            className="cursor-pointer rounded-none"
          >
            {t("cancel")}
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirm}
            className={`cursor-pointer rounded-none ${
              isClosing ? "bg-rose-700 text-white hover:bg-rose-800" : ""
            }`}
          >
            {isSubmitting
              ? t("updating")
              : targetStatus
                ? t(`actions.${targetStatus}`)
                : ""}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {isClosing && (
          <p className="border border-amber-200 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-950">
            {t("closingNotice")}
          </p>
        )}
        <label className="block space-y-1.5 text-xs font-semibold text-ink">
          <span>{t("notesLabel")}</span>
          <textarea
            rows={3}
            value={notes}
            disabled={isSubmitting}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder={t("notesPlaceholder")}
            className="w-full rounded-none border border-line bg-white p-2.5 text-xs font-normal text-ink outline-none focus:border-ink"
          />
        </label>
      </div>
    </ModalDialog>
  );
}
