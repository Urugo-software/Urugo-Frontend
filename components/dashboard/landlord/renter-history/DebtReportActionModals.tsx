import { useTranslations } from "next-intl";
import type { LandlordDebtReportDto } from "@/api/renter-history.api";
import { EvidenceUploadField } from "@/components/shared/EvidenceUploadField";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  useDebtReportActionModal,
  type DebtActionModalMode,
} from "@/hooks/useDebtReportActionModal";

export type { DebtActionModalMode };

interface DebtReportActionModalsProps {
  report: LandlordDebtReportDto;
  mode: DebtActionModalMode;
  onClose: () => void;
}

export function DebtReportActionModals({
  report,
  mode,
  onClose,
}: DebtReportActionModalsProps) {
  const t = useTranslations("landlord.renterHistory.live.actions");
  const state = useDebtReportActionModal(report, mode, onClose);

  if (!mode) return null;

  return (
    <ModalDialog open onClose={onClose} title={t(`${mode}Title`)} description={t(`${mode}Desc`)}>
      <div className="space-y-4 text-xs">
        {mode === "correct" && (
          <>
            {state.isFullMonths && (
              <Field>
                <FieldLabel>{t("unpaidMonthsLabel")}</FieldLabel>
                <Input
                  type="number"
                  min={1}
                  max={120}
                  value={state.unpaidMonths}
                  onChange={(e) => state.handleUnpaidMonthsChange(e.target.value)}
                  className="h-10 rounded-none border-line"
                />
              </Field>
            )}
            <Field>
              <FieldLabel>{t("amountLabel")}</FieldLabel>
              <Input
                type="number"
                min={1}
                value={state.amount}
                onChange={(e) => state.setAmount(e.target.value)}
                className="h-10 rounded-none border-line"
              />
            </Field>
            {state.needsAdjustment && (
              <Field>
                <FieldLabel>{t("adjustmentReasonLabel")}</FieldLabel>
                <Input
                  type="text"
                  value={state.adjustmentExplanation}
                  onChange={(e) => state.setAdjustmentExplanation(e.target.value)}
                  className="h-10 rounded-none border-line"
                />
              </Field>
            )}
            <Field>
              <FieldLabel>{t("explanationLabel")}</FieldLabel>
              <textarea
                rows={3}
                value={state.explanation}
                onChange={(e) => state.setExplanation(e.target.value)}
                className="w-full border border-line p-2.5 text-xs text-ink"
              />
            </Field>
            <EvidenceUploadField
              id="correct-debt-evidence"
              role="landlord"
              label={t("evidenceLabel")}
              uploadLabel={t("uploadFiles")}
              uploadingLabel={t("uploadingFiles")}
              uploadErrorLabel={t("uploadFailed")}
              batchLimitErrorLabel={t("uploadBatchLimit")}
              fileSizeErrorLabel={t("uploadFileTooLarge")}
              value={state.evidenceText}
              onChange={state.setEvidenceText}
            />
          </>
        )}
        <Field>
          <FieldLabel>{t(`${mode}ReasonLabel`)}</FieldLabel>
          <textarea
            rows={3}
            value={state.reason}
            onChange={(e) => state.setReason(e.target.value)}
            className="w-full border border-line p-2.5 text-xs text-ink"
          />
        </Field>
        {state.formError && (
          <p role="alert" className="text-xs font-medium text-rose-700">{state.formError}</p>
        )}
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="outline" onClick={onClose} className="rounded-none">{t("cancel")}</Button>
          <Button type="button" disabled={state.isPending} onClick={() => void state.handleConfirm()} className="rounded-none bg-ink text-white hover:bg-black">
            {state.isPending ? t("saving") : t(`${mode}Confirm`)}
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
}
