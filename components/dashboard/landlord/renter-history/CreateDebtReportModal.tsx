import { useLocale, useTranslations } from "next-intl";
import { EvidenceUploadField } from "@/components/shared/EvidenceUploadField";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useCreateDebtReportForm } from "@/hooks/useCreateDebtReportForm";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";

interface CreateDebtReportModalProps {
  open: boolean;
  initialLeaseId?: string;
  onClose: () => void;
}

export function CreateDebtReportModal({
  open,
  initialLeaseId,
  onClose,
}: CreateDebtReportModalProps) {
  const t = useTranslations("landlord.renterHistory.live.createModal");
  const locale = useLocale() as AppLocale;
  const { form, endedLeases, calculatedPreviewRwf, isLoadingLeases, isSubmitting, onSubmit } =
    useCreateDebtReportForm(open, onClose, initialLeaseId);
  const calcType = form.watch("calculationType");
  const evidenceText = form.watch("evidenceText");
  const { errors } = form.formState;

  return (
    <ModalDialog open={open} onClose={onClose} title={t("title")} description={t("description")}>
      <form onSubmit={(e) => void form.handleSubmit(onSubmit)(e)} className="space-y-4 text-xs">
        <Field>
          <FieldLabel>{t("leaseLabel")}</FieldLabel>
          <select {...form.register("leaseId", { required: t("errors.leaseRequired") })} className="h-10 w-full border border-line bg-white px-3 text-xs text-ink">
            <option value="">{isLoadingLeases ? t("loadingLeases") : t("selectLease")}</option>
            {endedLeases.map((lease) => (
              <option key={lease.id} value={lease.id}>
                {lease.renter.name} — {lease.property.title}
                {lease.unit?.displayName ? ` (${lease.unit.displayName})` : ""} · {lease.status}
              </option>
            ))}
          </select>
          {!isLoadingLeases && endedLeases.length === 0 && (
            <p className="text-[11px] text-amber-800">{t("noEndedLeasesHint")}</p>
          )}
          {errors.leaseId && <FieldError>{errors.leaseId.message}</FieldError>}
        </Field>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel>{t("calcTypeLabel")}</FieldLabel>
            <select {...form.register("calculationType")} className="h-10 w-full border border-line bg-white px-3 text-xs text-ink">
              <option value="PARTIAL_AMOUNT">{t("calcPartial")}</option>
              <option value="FULL_MONTHS">{t("calcFullMonths")}</option>
            </select>
          </Field>
          {calcType === "FULL_MONTHS" ? (
            <Field>
              <FieldLabel>{t("unpaidMonthsLabel")}</FieldLabel>
              <Input type="number" min={1} max={120} {...form.register("unpaidMonths", { required: t("errors.monthsInvalid") })} className="h-10 rounded-none border-line" />
              {calculatedPreviewRwf !== null && (
                <p className="text-[11px] font-medium text-ink">{t("calculatedPreview", { amount: formatRwfLocalized(calculatedPreviewRwf, locale) })}</p>
              )}
              {errors.unpaidMonths && <FieldError>{errors.unpaidMonths.message}</FieldError>}
            </Field>
          ) : (
            <Field>
              <FieldLabel>{t("claimedAmountLabel")}</FieldLabel>
              <Input type="number" min={1} {...form.register("claimedAmount", { required: t("errors.amountRequired") })} className="h-10 rounded-none border-line" />
              {errors.claimedAmount && <FieldError>{errors.claimedAmount.message}</FieldError>}
            </Field>
          )}
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field>
            <FieldLabel>{t("periodStartLabel")}</FieldLabel>
            <Input type="date" {...form.register("periodStart", { required: t("errors.periodRequired") })} className="h-10 rounded-none border-line" />
            {errors.periodStart && <FieldError>{errors.periodStart.message}</FieldError>}
          </Field>
          <Field>
            <FieldLabel>{t("periodEndLabel")}</FieldLabel>
            <Input type="date" {...form.register("periodEnd", { required: t("errors.periodRequired") })} className="h-10 rounded-none border-line" />
            {errors.periodEnd && <FieldError>{errors.periodEnd.message}</FieldError>}
          </Field>
        </div>
        <Field>
          <FieldLabel>{t("explanationLabel")}</FieldLabel>
          <textarea rows={3} {...form.register("explanation", { required: t("errors.explanationRequired"), minLength: { value: 5, message: t("errors.explanationRequired") } })} className="w-full border border-line p-2.5 text-xs text-ink" />
          {errors.explanation && <FieldError>{errors.explanation.message}</FieldError>}
        </Field>
        <EvidenceUploadField id="create-debt-evidence" role="landlord" label={t("evidenceLabel")} uploadLabel={t("uploadFiles")} uploadingLabel={t("uploadingFiles")} uploadErrorLabel={t("errors.uploadFailed")} batchLimitErrorLabel={t("errors.uploadBatchLimit")} fileSizeErrorLabel={t("errors.uploadFileTooLarge")} value={evidenceText} onChange={(next) => form.setValue("evidenceText", next, { shouldValidate: true })} error={errors.evidenceText?.message} />
        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="outline" onClick={onClose} className="rounded-none">{t("cancel")}</Button>
          <Button type="submit" disabled={isSubmitting || endedLeases.length === 0} className="rounded-none bg-ink text-white hover:bg-black">{isSubmitting ? t("submitting") : t("submit")}</Button>
        </div>
      </form>
    </ModalDialog>
  );
}
