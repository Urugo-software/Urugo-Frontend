import { useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import type { LandlordDebtReportDto } from "@/api/renter-history.api";
import { EvidenceUploadField } from "@/components/shared/EvidenceUploadField";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  useCorrectLandlordDebtReport,
  useSettleLandlordDebtReport,
  useWithdrawLandlordDebtReport,
} from "@/hooks/query/renter-history.hooks";
import { extractApiErrorMessage, parseEvidenceUrlLines } from "@/utils/rental-debt";

export type DebtActionModalMode = "correct" | "settle" | "withdraw" | null;

interface DebtReportActionModalsProps {
  report: LandlordDebtReportDto;
  mode: DebtActionModalMode;
  onClose: () => void;
}

export function DebtReportActionModals({ report, mode, onClose }: DebtReportActionModalsProps) {
  const t = useTranslations("landlord.renterHistory.live.actions");
  const correctMutation = useCorrectLandlordDebtReport();
  const settleMutation = useSettleLandlordDebtReport();
  const withdrawMutation = useWithdrawLandlordDebtReport();

  const [amount, setAmount] = useState(String(report.claimedAmount));
  const [explanation, setExplanation] = useState(report.explanation);
  const [evidenceText, setEvidenceText] = useState(report.evidenceUrls.join("\n"));
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const isPending = correctMutation.isPending || settleMutation.isPending || withdrawMutation.isPending;

  async function handleConfirm() {
    setFormError(null);
    try {
      if (mode === "settle") {
        await settleMutation.mutateAsync({ reportId: report.id, settlementNotes: reason.trim() || undefined });
        toast.success(t("toastSettled"));
      } else if (mode === "withdraw") {
        await withdrawMutation.mutateAsync({ reportId: report.id, reason: reason.trim() || undefined });
        toast.success(t("toastWithdrawn"));
      } else if (mode === "correct") {
        const parsedAmount = Number(amount);
        if (!Number.isInteger(parsedAmount) || parsedAmount <= 0 || reason.trim().length < 3) {
          setFormError(t("invalidCorrection"));
          return;
        }
        const evidence = parseEvidenceUrlLines(evidenceText);
        if (!evidence.valid || evidence.urls.length === 0) {
          setFormError(t("invalidEvidence"));
          return;
        }
        await correctMutation.mutateAsync({
          reportId: report.id,
          payload: { claimedAmount: parsedAmount, explanation: explanation.trim(), evidenceUrls: evidence.urls, correctionReason: reason.trim() },
        });
        toast.success(t("toastCorrected"));
      }
      setReason("");
      onClose();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("actionFailed")));
    }
  }

  if (!mode) return null;

  return (
    <ModalDialog open={Boolean(mode)} onClose={onClose} title={t(`${mode}Title`)} description={t(`${mode}Desc`)}>
      <div className="space-y-4 text-xs">
        {mode === "correct" && (
          <>
            <Field>
              <FieldLabel>{t("amountLabel")}</FieldLabel>
              <Input type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} className="h-10 rounded-none border-line" />
            </Field>
            <Field>
              <FieldLabel>{t("explanationLabel")}</FieldLabel>
              <textarea rows={3} value={explanation} onChange={(e) => setExplanation(e.target.value)} className="w-full border border-line p-2.5 text-xs text-ink" />
            </Field>
            <EvidenceUploadField
              id="correct-debt-evidence"
              role="landlord"
              label={t("evidenceLabel")}
              uploadLabel={t("uploadFiles")}
              uploadingLabel={t("uploadingFiles")}
              value={evidenceText}
              onChange={setEvidenceText}
            />
          </>
        )}
        <Field>
          <FieldLabel>{t(`${mode}ReasonLabel`)}</FieldLabel>
          <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full border border-line p-2.5 text-xs text-ink" />
        </Field>
        {formError && <p role="alert" className="text-xs font-medium text-rose-700">{formError}</p>}
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="outline" onClick={onClose} className="rounded-none">{t("cancel")}</Button>
          <Button type="button" disabled={isPending} onClick={() => void handleConfirm()} className="rounded-none bg-ink text-white hover:bg-black">
            {isPending ? t("saving") : t(`${mode}Confirm`)}
          </Button>
        </div>
      </div>
    </ModalDialog>
  );
}
