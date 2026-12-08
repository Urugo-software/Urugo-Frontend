import { useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import type { LandlordDebtReportDto } from "@/api/renter-history.api";
import {
  useCorrectLandlordDebtReport,
  useSettleLandlordDebtReport,
  useWithdrawLandlordDebtReport,
} from "@/hooks/query/renter-history.hooks";
import { extractApiErrorMessage, parseEvidenceUrlLines } from "@/utils/rental-debt";

export type DebtActionModalMode = "correct" | "settle" | "withdraw" | null;

export function useDebtReportActionModal(
  report: LandlordDebtReportDto,
  mode: DebtActionModalMode,
  onClose: () => void,
) {
  const t = useTranslations("landlord.renterHistory.live.actions");
  const correctMutation = useCorrectLandlordDebtReport();
  const settleMutation = useSettleLandlordDebtReport();
  const withdrawMutation = useWithdrawLandlordDebtReport();

  const [unpaidMonths, setUnpaidMonths] = useState(String(report.unpaidMonths ?? 1));
  const [amount, setAmount] = useState(String(report.claimedAmount));
  const [adjustmentExplanation, setAdjustmentExplanation] = useState(report.adjustmentExplanation ?? "");
  const [explanation, setExplanation] = useState(report.explanation);
  const [evidenceText, setEvidenceText] = useState(report.evidenceUrls.join("\n"));
  const [reason, setReason] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const isPending =
    correctMutation.isPending || settleMutation.isPending || withdrawMutation.isPending;
  const isFullMonths = report.calculationType === "FULL_MONTHS" && Boolean(report.monthlyRent);
  const parsedMonths = Number(unpaidMonths);
  const parsedAmount = Number(amount);
  const expectedCalculated =
    isFullMonths && Number.isInteger(parsedMonths) && parsedMonths >= 1
      ? (report.monthlyRent ?? 0) * parsedMonths
      : null;
  const needsAdjustment =
    expectedCalculated !== null &&
    Number.isInteger(parsedAmount) &&
    parsedAmount !== expectedCalculated;

  function handleUnpaidMonthsChange(value: string) {
    setUnpaidMonths(value);
    const months = Number(value);
    if (Number.isInteger(months) && months >= 1 && report.monthlyRent) {
      setAmount(String(months * report.monthlyRent));
    }
  }

  async function handleConfirm() {
    setFormError(null);
    try {
      if (mode === "settle") {
        await settleMutation.mutateAsync({
          reportId: report.id,
          settlementNotes: reason.trim() || undefined,
        });
        toast.success(t("toastSettled"));
      } else if (mode === "withdraw") {
        await withdrawMutation.mutateAsync({
          reportId: report.id,
          reason: reason.trim() || undefined,
        });
        toast.success(t("toastWithdrawn"));
      } else if (mode === "correct") {
        if (!Number.isInteger(parsedAmount) || parsedAmount <= 0 || reason.trim().length < 3) {
          setFormError(t("invalidCorrection"));
          return;
        }
        if (isFullMonths && (!Number.isInteger(parsedMonths) || parsedMonths < 1 || parsedMonths > 120)) {
          setFormError(t("invalidMonths"));
          return;
        }
        if (needsAdjustment && adjustmentExplanation.trim().length < 3) {
          setFormError(t("adjustmentRequired"));
          return;
        }
        const evidence = parseEvidenceUrlLines(evidenceText);
        if (!evidence.valid || evidence.urls.length === 0) {
          setFormError(t("invalidEvidence"));
          return;
        }
        await correctMutation.mutateAsync({
          reportId: report.id,
          payload: {
            ...(isFullMonths ? { unpaidMonths: parsedMonths } : {}),
            claimedAmount: parsedAmount,
            ...(needsAdjustment ? { adjustmentExplanation: adjustmentExplanation.trim() } : {}),
            explanation: explanation.trim(),
            evidenceUrls: evidence.urls,
            correctionReason: reason.trim(),
          },
        });
        toast.success(t("toastCorrected"));
      }
      onClose();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("actionFailed")));
    }
  }

  return {
    unpaidMonths,
    amount,
    adjustmentExplanation,
    explanation,
    evidenceText,
    reason,
    formError,
    isPending,
    isFullMonths,
    needsAdjustment,
    handleUnpaidMonthsChange,
    setAmount,
    setAdjustmentExplanation,
    setExplanation,
    setEvidenceText,
    setReason,
    handleConfirm,
  };
}
