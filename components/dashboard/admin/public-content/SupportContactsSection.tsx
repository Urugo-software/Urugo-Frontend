"use client";

import { useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  ApiPublicSupportContacts,
  UpdateSupportContactsPayload,
} from "@/lib/api/admin-public-content.api";
import type { SupportContactsFormValues } from "./types";
import {
  PUBLIC_CONTENT_LIMITS,
  shouldSyncFormFromServer,
  validateAuditReason,
  validateSupportEmail,
  validateSupportPhone,
} from "./validation";

interface SupportContactsSectionProps {
  data: ApiPublicSupportContacts;
  canManage: boolean;
  isSaving: boolean;
  onSave: (payload: UpdateSupportContactsPayload) => Promise<boolean>;
}

export function SupportContactsSection({
  data,
  canManage,
  isSaving,
  onSave,
}: SupportContactsSectionProps) {
  const t = useTranslations("admin.publicContent");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<SupportContactsFormValues>({
    defaultValues: {
      supportPhone: data.supportPhone,
      supportEmail: data.supportEmail,
      reason: "",
    },
  });

  const isDirtyRef = useRef(isDirty);
  useEffect(() => {
    isDirtyRef.current = isDirty;
  }, [isDirty]);

  useEffect(() => {
    if (!shouldSyncFormFromServer(isDirtyRef.current)) return;
    reset({
      supportPhone: data.supportPhone,
      supportEmail: data.supportEmail,
      reason: "",
    });
  }, [data, reset]);

  const handleDiscard = () => {
    reset({
      supportPhone: data.supportPhone,
      supportEmail: data.supportEmail,
      reason: "",
    });
  };

  const submitForm = handleSubmit(async (values) => {
    const payload: UpdateSupportContactsPayload = {
      supportPhone: values.supportPhone.trim(),
      supportEmail: values.supportEmail.trim(),
      reason: values.reason.trim(),
    };
    const ok = await onSave(payload);
    if (ok) {
      reset({
        supportPhone: payload.supportPhone,
        supportEmail: payload.supportEmail,
        reason: "",
      });
    }
  });

  return (
    <form
      onSubmit={submitForm}
      className="space-y-4 border border-line bg-white p-5"
    >
      <div className="border-b border-line pb-3">
        <h3 className="text-[13px] font-bold text-ink">{t("contactsTitle")}</h3>
        <p className="text-xs text-body">{t("contactsDesc")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="pc-support-phone"
            className="block text-xs font-semibold text-ink"
          >
            {t("supportPhoneLabel")}
          </label>
          <Input
            id="pc-support-phone"
            disabled={!canManage || isSaving}
            {...register("supportPhone", {
              validate: {
                required: (value) =>
                  value.trim().length > 0 || t("phoneRequired"),
                format: (value) =>
                  validateSupportPhone(value) || t("phoneInvalid"),
              },
            })}
            className="mt-1 h-9 rounded-none border-line bg-white text-[13px]"
          />
          {errors.supportPhone ? (
            <p className="mt-1 text-xs text-rose-700">
              {errors.supportPhone.message}
            </p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor="pc-support-email"
            className="block text-xs font-semibold text-ink"
          >
            {t("supportEmailLabel")}
          </label>
          <Input
            id="pc-support-email"
            type="email"
            maxLength={PUBLIC_CONTENT_LIMITS.supportEmail}
            disabled={!canManage || isSaving}
            {...register("supportEmail", {
              validate: (value) =>
                validateSupportEmail(value) || t("emailRequired"),
            })}
            className="mt-1 h-9 rounded-none border-line bg-white text-[13px]"
          />
          {errors.supportEmail ? (
            <p className="mt-1 text-xs text-rose-700">
              {errors.supportEmail.message}
            </p>
          ) : null}
        </div>
      </div>

      {canManage ? (
        <>
          <div>
            <label
              htmlFor="pc-contacts-reason"
              className="block text-xs font-semibold text-ink"
            >
              {t("changeReasonLabel")} *
            </label>
            <Input
              id="pc-contacts-reason"
              disabled={isSaving}
              placeholder={t("changeReasonPlaceholder")}
              {...register("reason", {
                validate: (value) =>
                  validateAuditReason(value) || t("reasonRequired"),
              })}
              className="mt-1 h-9 rounded-none border-line bg-white text-[13px]"
            />
            {errors.reason ? (
              <p className="mt-1 text-xs text-rose-700">
                {errors.reason.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <span
              className={`text-xs font-semibold ${
                isDirty ? "text-amber-700" : "text-body"
              }`}
            >
              {isDirty ? t("unsavedChanges") : t("allSaved")}
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={!isDirty || isSaving}
                onClick={handleDiscard}
                className="h-9 rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface disabled:opacity-50"
              >
                {t("discardChanges")}
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="h-9 rounded-none border border-ink bg-white px-5 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white disabled:opacity-50"
              >
                {isSaving ? t("saving") : t("saveContacts")}
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </form>
  );
}
