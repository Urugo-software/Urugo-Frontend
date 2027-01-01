"use client";

import { useEffect, useRef } from "react";
import { ExternalLink } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  ApiPublicAnnouncement,
  UpdateAnnouncementPayload,
} from "@/lib/api/admin-public-content.api";
import type { AnnouncementFormValues } from "./types";
import {
  PUBLIC_CONTENT_LIMITS,
  shouldSyncFormFromServer,
  validateAnnouncementRequiredField,
  validateAuditReason,
  validateSafeCtaHref,
} from "./validation";

interface PublicAnnouncementSectionProps {
  data: ApiPublicAnnouncement;
  canManage: boolean;
  isSaving: boolean;
  onSave: (payload: UpdateAnnouncementPayload) => Promise<boolean>;
}

export function PublicAnnouncementSection({
  data,
  canManage,
  isSaving,
  onSave,
}: PublicAnnouncementSectionProps) {
  const t = useTranslations("admin.publicContent");

  const {
    register,
    handleSubmit,
    reset,
    control,
    getValues,
    formState: { errors, isDirty },
  } = useForm<AnnouncementFormValues>({
    defaultValues: {
      enabled: data.enabled,
      title: data.title,
      message: data.message,
      ctaLabel: data.ctaLabel,
      ctaHref: data.ctaHref,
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
      enabled: data.enabled,
      title: data.title,
      message: data.message,
      ctaLabel: data.ctaLabel,
      ctaHref: data.ctaHref,
      reason: "",
    });
  }, [data, reset]);

  const enabled = useWatch({ control, name: "enabled" });
  const title = useWatch({ control, name: "title" });
  const message = useWatch({ control, name: "message" });
  const ctaLabel = useWatch({ control, name: "ctaLabel" });
  const ctaHref = useWatch({ control, name: "ctaHref" });

  const handleDiscard = () => {
    reset({
      enabled: data.enabled,
      title: data.title,
      message: data.message,
      ctaLabel: data.ctaLabel,
      ctaHref: data.ctaHref,
      reason: "",
    });
  };

  const submitForm = handleSubmit(async (values) => {
    const payload: UpdateAnnouncementPayload = {
      enabled: values.enabled,
      title: values.title.trim(),
      message: values.message.trim(),
      ctaLabel: values.ctaLabel.trim(),
      ctaHref: values.ctaHref.trim(),
      reason: values.reason.trim(),
    };
    const ok = await onSave(payload);
    if (ok) {
      reset({
        enabled: payload.enabled,
        title: payload.title,
        message: payload.message,
        ctaLabel: payload.ctaLabel,
        ctaHref: payload.ctaHref,
        reason: "",
      });
    }
  });

  return (
    <form
      onSubmit={submitForm}
      className="space-y-4 border border-line bg-white p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
        <div className="space-y-0.5">
          <h3 className="text-[13px] font-bold text-ink">
            {t("announcementTitle")}
          </h3>
          <p className="text-xs text-body">{t("announcementDesc")}</p>
        </div>
        <div className="flex items-center gap-4">
          <span
            className={`text-xs font-semibold ${
              enabled ? "text-emerald-700" : "text-body"
            }`}
          >
            {enabled ? t("statusActive") : t("statusInactive")}
          </span>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-ink">
            <input
              type="checkbox"
              disabled={!canManage || isSaving}
              {...register("enabled")}
              className="size-4 accent-ink disabled:cursor-not-allowed"
            />
            {t("enableBanner")}
          </label>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="pc-banner-title"
            className="block text-xs font-semibold text-ink"
          >
            {t("bannerTitleLabel")}
          </label>
          <Input
            id="pc-banner-title"
            maxLength={PUBLIC_CONTENT_LIMITS.title}
            disabled={!canManage || isSaving}
            {...register("title", {
              validate: {
                requiredWhenEnabled: (value) =>
                  validateAnnouncementRequiredField(
                    getValues("enabled"),
                    value,
                  ) || t("titleRequired"),
                maxLength: (value) =>
                  value.trim().length <= PUBLIC_CONTENT_LIMITS.title ||
                  t("maxLength", { max: PUBLIC_CONTENT_LIMITS.title }),
              },
            })}
            className="mt-1 h-9 rounded-none border-line bg-white text-[13px]"
          />
          {errors.title ? (
            <p className="mt-1 text-xs text-rose-700">{errors.title.message}</p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor="pc-banner-cta-label"
            className="block text-xs font-semibold text-ink"
          >
            {t("bannerCtaLabel")}
          </label>
          <Input
            id="pc-banner-cta-label"
            maxLength={PUBLIC_CONTENT_LIMITS.ctaLabel}
            disabled={!canManage || isSaving}
            {...register("ctaLabel", {
              validate: (value) =>
                value.trim().length <= PUBLIC_CONTENT_LIMITS.ctaLabel ||
                t("maxLength", { max: PUBLIC_CONTENT_LIMITS.ctaLabel }),
            })}
            placeholder={t("bannerCtaLabelPlaceholder")}
            className="mt-1 h-9 rounded-none border-line bg-white text-[13px]"
          />
          {errors.ctaLabel ? (
            <p className="mt-1 text-xs text-rose-700">
              {errors.ctaLabel.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="pc-banner-message"
            className="block text-xs font-semibold text-ink"
          >
            {t("bannerMessageLabel")}
          </label>
          <Input
            id="pc-banner-message"
            maxLength={PUBLIC_CONTENT_LIMITS.message}
            disabled={!canManage || isSaving}
            {...register("message", {
              validate: {
                requiredWhenEnabled: (value) =>
                  validateAnnouncementRequiredField(
                    getValues("enabled"),
                    value,
                  ) || t("messageRequired"),
                maxLength: (value) =>
                  value.trim().length <= PUBLIC_CONTENT_LIMITS.message ||
                  t("maxLength", { max: PUBLIC_CONTENT_LIMITS.message }),
              },
            })}
            className="mt-1 h-9 rounded-none border-line bg-white text-[13px]"
          />
          {errors.message ? (
            <p className="mt-1 text-xs text-rose-700">
              {errors.message.message}
            </p>
          ) : null}
        </div>
        <div>
          <label
            htmlFor="pc-banner-link"
            className="block text-xs font-semibold text-ink"
          >
            {t("bannerLinkLabel")}
          </label>
          <Input
            id="pc-banner-link"
            maxLength={PUBLIC_CONTENT_LIMITS.ctaHref}
            disabled={!canManage || isSaving}
            {...register("ctaHref", {
              validate: (value) =>
                validateSafeCtaHref(value) || t("ctaHrefInvalid"),
            })}
            placeholder="/properties"
            className="mt-1 h-9 rounded-none border-line bg-white font-mono text-xs"
          />
          {errors.ctaHref ? (
            <p className="mt-1 text-xs text-rose-700">
              {errors.ctaHref.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="border border-line bg-surface/40 p-3">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-body">
          {t("previewLabel")}
        </p>
        {enabled ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-l-2 border-ink bg-white px-3 py-2 text-[13px]">
            <div className="min-w-0">
              <span className="font-semibold text-ink">{title || "—"}</span>
              {message ? (
                <span className="ml-2 text-xs text-body">{message}</span>
              ) : null}
            </div>
            {ctaLabel || ctaHref ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                {ctaLabel || t("previewDefaultCta")}
                <ExternalLink aria-hidden="true" className="size-3" />
              </span>
            ) : null}
          </div>
        ) : (
          <p className="text-xs text-body">{t("previewHidden")}</p>
        )}
      </div>

      {canManage ? (
        <>
          <div>
            <label
              htmlFor="pc-announcement-reason"
              className="block text-xs font-semibold text-ink"
            >
              {t("changeReasonLabel")} *
            </label>
            <Input
              id="pc-announcement-reason"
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
                {isSaving ? t("saving") : t("saveAnnouncement")}
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </form>
  );
}
