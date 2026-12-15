"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import type {
  LandlordPaymentDestinationDto,
  UpdatePaymentDestinationPayload,
} from "@/api/landlord-payment-destinations.api";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { DestinationModalShell } from "./DestinationModalShell";

interface EditFormValues {
  accountHolderName: string;
  label: string;
  isDefault: boolean;
}

interface EditDestinationModalProps {
  destination: LandlordPaymentDestinationDto;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: UpdatePaymentDestinationPayload) => Promise<string | null>;
}

export function EditDestinationModal({
  destination,
  isSubmitting,
  onClose,
  onSubmit,
}: EditDestinationModalProps) {
  const t = useTranslations("landlord.settings.payouts");
  const [serverError, setServerError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<EditFormValues>({
    defaultValues: {
      accountHolderName: destination.accountHolderName,
      label: destination.label ?? "",
      isDefault: destination.isDefault,
    },
  });

  const handleFormSubmit = async (values: EditFormValues) => {
    setServerError(null);
    const payload: UpdatePaymentDestinationPayload = {
      accountHolderName: values.accountHolderName.trim(),
      label: values.label.trim() || null,
      ...(destination.status === "ACTIVE" ? { isDefault: values.isDefault } : {}),
    };
    const err = await onSubmit(payload);
    if (err) setServerError(err);
  };

  const subtitle = `${destination.network === "MTN_MOMO" ? t("networks.mtn") : t("networks.airtel")} · ${destination.maskedPhone}`;

  return (
    <DestinationModalShell
      title={t("editModal.title")}
      subtitle={subtitle}
      closeLabel={t("actions.close")}
      onClose={onClose}
    >
      <p className="mt-3 border border-line bg-surface/60 p-2.5 text-[11px] text-body">
        {t("editModal.immutableHint")}
      </p>

      <form noValidate onSubmit={handleSubmit(handleFormSubmit)} className="mt-4 space-y-4">
        <Field>
          <FieldLabel htmlFor="edit-holder">{t("addModal.holderLabel")} *</FieldLabel>
          <Input
            id="edit-holder"
            className="h-10 rounded-none"
            {...register("accountHolderName", {
              validate: (v) => v.trim().length >= 2 || t("validation.holderRequired"),
            })}
          />
          <FieldError>{errors.accountHolderName?.message}</FieldError>
        </Field>

        <Field>
          <FieldLabel htmlFor="edit-label">{t("addModal.labelField")}</FieldLabel>
          <Input id="edit-label" className="h-10 rounded-none" {...register("label")} />
        </Field>

        {destination.status === "ACTIVE" && (
          <label className="flex cursor-pointer items-center gap-2 text-xs text-ink">
            <input type="checkbox" className="h-4 w-4 accent-primary" {...register("isDefault")} />
            <span>{t("editModal.setDefaultLabel")}</span>
          </label>
        )}

        {serverError && <p className="border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800">{serverError}</p>}

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="outline" onClick={onClose} className="cursor-pointer rounded-none">{t("actions.cancel")}</Button>
          <Button type="submit" disabled={isSubmitting} className="cursor-pointer rounded-none">
            {isSubmitting ? t("editModal.saving") : t("editModal.saveBtn")}
          </Button>
        </div>
      </form>
    </DestinationModalShell>
  );
}
