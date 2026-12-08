"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import toast from "react-hot-toast";
import type { RenterDebtReportDto } from "@/api/renter-history.api";
import { EvidenceUploadField } from "@/components/shared/EvidenceUploadField";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { useDisputeRenterDebtReport } from "@/hooks/query/renter-history.hooks";
import { extractApiErrorMessage, parseEvidenceUrlLines } from "@/utils/rental-debt";

interface DisputeIssueModalProps {
  report: RenterDebtReportDto | null;
  onClose: () => void;
}

export function DisputeIssueModal({ report, onClose }: DisputeIssueModalProps) {
  const t = useTranslations("renter.rentalHistory.live.disputeModal");
  const tActions = useTranslations("common.actions");
  const locale = useLocale() as AppLocale;
  const disputeMutation = useDisputeRenterDebtReport();
  const [reason, setReason] = useState("");
  const [evidenceText, setEvidenceText] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!report) return null;
  const formattedAmount = formatRwfLocalized(report.claimedAmount, locale);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!report) return;
    setErrorMsg(null);
    if (reason.trim().length < 5) {
      setErrorMsg(t("reasonError"));
      return;
    }
    const evidence = parseEvidenceUrlLines(evidenceText);
    if (!evidence.valid) {
      setErrorMsg(t("evidenceError"));
      return;
    }
    try {
      await disputeMutation.mutateAsync({
        reportId: report.id,
        payload: {
          disputeReason: reason.trim(),
          ...(evidence.urls.length > 0 ? { disputeEvidenceUrls: evidence.urls } : {}),
        },
      });
      toast.success(t("toastSuccess"));
      setReason("");
      setEvidenceText("");
      onClose();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("submitError")));
    }
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      title={t("title")}
      description={`${report.lease.property.title} · ${formattedAmount}`}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} className="cursor-pointer rounded-none">{tActions("cancel")}</Button>
          <Button type="submit" form="renter-dispute-form" disabled={disputeMutation.isPending} className="cursor-pointer rounded-none bg-ink text-white hover:bg-black">
            {disputeMutation.isPending ? t("submitting") : t("submitButton")}
          </Button>
        </>
      }
    >
      <form id="renter-dispute-form" noValidate onSubmit={(e) => void handleSubmit(e)} className="space-y-4 text-xs">
        <p className="border-l-2 border-amber-500 bg-amber-50/60 px-3 py-2 text-xs leading-relaxed text-body">
          {t("infoNotice")}
        </p>
        <Field>
          <FieldLabel htmlFor="dispute-reason">{t("reasonLabel")}</FieldLabel>
          <textarea id="dispute-reason" rows={4} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t("reasonPlaceholder")} className="w-full rounded-none border border-input bg-white p-3 text-sm" />
        </Field>
        <EvidenceUploadField
          id="dispute-evidence"
          role="renter"
          label={t("evidenceLabel")}
          uploadLabel={t("uploadFiles")}
          uploadingLabel={t("uploadingFiles")}
          uploadErrorLabel={t("uploadFailed")}
          batchLimitErrorLabel={t("uploadBatchLimit")}
          fileSizeErrorLabel={t("uploadFileTooLarge")}
          value={evidenceText}
          onChange={setEvidenceText}
        />
        {errorMsg && <FieldError>{errorMsg}</FieldError>}
      </form>
    </ModalDialog>
  );
}
