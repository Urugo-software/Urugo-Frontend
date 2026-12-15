"use client";

import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import type { LandlordPaymentDto } from "@/api/landlord-payments.api";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { PaymentRejectionCategory } from "@/types/landlord";
import { PAYMENT_REJECTION_OPTIONS } from "@/utils/rental-debt";

interface RejectFormValues {
  category: PaymentRejectionCategory;
  reason: string;
}

interface RejectPaymentModalProps {
  payment: LandlordPaymentDto | null;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onConfirm: (paymentId: string, reason: string) => void;
}

export function RejectPaymentModal({
  payment,
  isSubmitting = false,
  errorMessage = null,
  onClose,
  onConfirm,
}: RejectPaymentModalProps) {
  const t = useTranslations("landlord.payments.rejectModal");
  const tPayments = useTranslations("landlord.payments");
  const locale = useLocale() as AppLocale;
  const { register, handleSubmit, reset, formState: { errors } } = useForm<RejectFormValues>({
    defaultValues: { category: "invalid_receipt", reason: "" },
  });

  useEffect(() => {
    if (!payment) reset({ category: "invalid_receipt", reason: "" });
  }, [payment, reset]);

  const handleClose = () => {
    if (isSubmitting) return;
    reset();
    onClose();
  };

  const onSubmit = (values: RejectFormValues) => {
    if (!payment) return;
    const categoryLabel = t(`categories.${values.category}.label`);
    const formattedReason = `${categoryLabel}: ${values.reason.trim()}`;
    onConfirm(payment.id, formattedReason);
  };

  return (
    <ModalDialog
      open={Boolean(payment)}
      onClose={handleClose}
      variant="alert"
      title={t("title")}
      description={
        payment
          ? `${payment.renter.name || tPayments("tenantFallback")} · ${payment.lease.property.title} · ${formatRwfLocalized(payment.amount, locale)}`
          : undefined
      }
      footer={
        <>
          <Button type="button" variant="outline" disabled={isSubmitting} onClick={handleClose} className="cursor-pointer rounded-none">
            {t("cancel")}
          </Button>
          <Button type="submit" form="reject-payment-form" variant="destructive" disabled={isSubmitting} className="cursor-pointer rounded-none">
            {isSubmitting ? "Rejecting..." : t("confirmBtn")}
          </Button>
        </>
      }
    >
      <form id="reject-payment-form" noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {errorMessage ? (
          <div role="alert" className="border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800">{errorMessage}</div>
        ) : null}
        <Field>
          <FieldLabel htmlFor="reject-category" className="text-xs font-semibold">
            {t("categoryLabel")} <span className="text-rose-600">*</span>
          </FieldLabel>
          <select id="reject-category" disabled={isSubmitting} className="h-10 w-full rounded-none border border-input bg-white px-3 text-sm" {...register("category", { required: true })}>
            {PAYMENT_REJECTION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{t(`categories.${opt.value}.label`)}</option>
            ))}
          </select>
        </Field>
        <Field>
          <FieldLabel htmlFor="reject-reason" className="text-xs font-semibold">
            {t("explanationLabel")} <span className="text-rose-600">*</span>
          </FieldLabel>
          <textarea
            id="reject-reason"
            rows={3}
            disabled={isSubmitting}
            placeholder={t("explanationPlaceholder")}
            aria-invalid={!!errors.reason}
            className="w-full rounded-none border border-input bg-white p-3 text-sm"
            {...register("reason", { validate: (v) => v.trim().length >= 6 || t("explanationRequired") })}
          />
          <FieldError>{errors.reason?.message}</FieldError>
        </Field>
      </form>
    </ModalDialog>
  );
}
