"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import type { CreatePaymentDestinationPayload } from "@/api/landlord-payment-destinations.api";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  type MobileMoneyNetwork,
  validateDestinationPhoneInput,
} from "@/utils/payment-destinations";
import { DestinationModalShell } from "./DestinationModalShell";

interface AddFormValues {
  network: MobileMoneyNetwork;
  phoneNumber: string;
  accountHolderName: string;
  label: string;
}

interface AddDestinationModalProps {
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (payload: CreatePaymentDestinationPayload) => Promise<string | null>;
}

export function AddDestinationModal({ isSubmitting, onClose, onSubmit }: AddDestinationModalProps) {
  const t = useTranslations("landlord.settings.payouts");
  const [serverError, setServerError] = useState<string | null>(null);
  const [selectedNetwork, setSelectedNetwork] = useState<MobileMoneyNetwork>("MTN_MOMO");
  const { register, handleSubmit, setValue, trigger, formState: { errors } } = useForm<AddFormValues>({
    defaultValues: { network: "MTN_MOMO", phoneNumber: "", accountHolderName: "", label: "" },
  });

  const handleFormSubmit = async (values: AddFormValues) => {
    setServerError(null);
    const err = await onSubmit({
      network: values.network,
      phoneNumber: values.phoneNumber.trim(),
      accountHolderName: values.accountHolderName.trim(),
      label: values.label.trim() || null,
    });
    if (err) setServerError(err);
  };

  return (
    <DestinationModalShell title={t("addModal.title")} subtitle={t("addModal.subtitle")} closeLabel={t("actions.close")} onClose={onClose}>
      <form noValidate onSubmit={handleSubmit(handleFormSubmit)} className="mt-4 space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {(["MTN_MOMO", "AIRTEL_MONEY"] as const).map((net) => (
            <button
              key={net}
              type="button"
              onClick={() => {
                setSelectedNetwork(net);
                setValue("network", net, { shouldValidate: true });
                if (errors.phoneNumber) {
                  void trigger("phoneNumber");
                }
              }}
              className={`cursor-pointer border px-3 py-2.5 text-left text-xs font-semibold ${selectedNetwork === net ? "border-primary bg-primary/10 text-primary" : "border-line bg-white text-ink"}`}
            >
              {net === "MTN_MOMO" ? t("networks.mtn") : t("networks.airtel")}
              <span className="mt-0.5 block text-[10px] font-normal text-body">
                {net === "MTN_MOMO" ? "078 / 079" : "072 / 073"}
              </span>
            </button>
          ))}
        </div>

        <Field>
          <FieldLabel htmlFor="dest-phone">{t("addModal.phoneLabel")} *</FieldLabel>
          <Input
            id="dest-phone"
            placeholder={selectedNetwork === "MTN_MOMO" ? "0788123456" : "0722123456"}
            className="h-10 rounded-none"
            {...register("phoneNumber", {
              validate: (v, formValues) => {
                const res = validateDestinationPhoneInput(v, formValues.network);
                return res.valid || t(`validation.${res.errorKey}`);
              },
            })}
          />
          <FieldError>{errors.phoneNumber?.message}</FieldError>
        </Field>

        <Field>
          <FieldLabel htmlFor="dest-holder">{t("addModal.holderLabel")} *</FieldLabel>
          <Input
            id="dest-holder"
            placeholder={t("addModal.holderPlaceholder")}
            className="h-10 rounded-none"
            {...register("accountHolderName", {
              validate: (v) => v.trim().length >= 2 || t("validation.holderRequired"),
            })}
          />
          <FieldError>{errors.accountHolderName?.message}</FieldError>
        </Field>

        <Field>
          <FieldLabel htmlFor="dest-label">{t("addModal.labelField")}</FieldLabel>
          <Input id="dest-label" placeholder={t("addModal.labelPlaceholder")} className="h-10 rounded-none" {...register("label")} />
        </Field>

        {serverError && <p className="border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800">{serverError}</p>}

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <Button type="button" variant="outline" onClick={onClose} className="cursor-pointer rounded-none">{t("actions.cancel")}</Button>
          <Button type="submit" disabled={isSubmitting} className="cursor-pointer rounded-none">
            {isSubmitting ? t("addModal.submitting") : t("addModal.submitBtn")}
          </Button>
        </div>
      </form>
    </DestinationModalShell>
  );
}
