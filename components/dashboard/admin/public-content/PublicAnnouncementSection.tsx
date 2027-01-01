"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Megaphone } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ANNOUNCEMENT_TARGET_GROUPS,
  DEFAULT_ANNOUNCEMENT_TARGETS,
  toggleAnnouncementTarget,
  validateAnnouncementTargets,
} from "@/lib/announcement-targets";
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

function normalizeInitialTargets(targets: string[] | undefined): string[] {
  return Array.isArray(targets) ? [...targets] : [...DEFAULT_ANNOUNCEMENT_TARGETS];
}

export function PublicAnnouncementSection({
  data,
  canManage,
  isSaving,
  onSave,
}: PublicAnnouncementSectionProps) {
  const t = useTranslations("admin.publicContent");
  const [targetsOpen, setTargetsOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    control,
    getValues,
    setValue,
    formState: { errors, isDirty },
  } = useForm<AnnouncementFormValues>({
    defaultValues: {
      enabled: data.enabled,
      title: data.title,
      message: data.message,
      ctaLabel: data.ctaLabel,
      ctaHref: data.ctaHref,
      targets: normalizeInitialTargets(data.targets),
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
      targets: normalizeInitialTargets(data.targets),
      reason: "",
    });
  }, [data, reset]);

  const enabled = useWatch({ control, name: "enabled" });
  const title = useWatch({ control, name: "title" });
  const message = useWatch({ control, name: "message" });
  const ctaLabel = useWatch({ control, name: "ctaLabel" });
  const ctaHref = useWatch({ control, name: "ctaHref" });
  const targets = useWatch({ control, name: "targets" }) ?? [];

  const handleDiscard = () => {
    reset({
      enabled: data.enabled,
      title: data.title,
      message: data.message,
      ctaLabel: data.ctaLabel,
      ctaHref: data.ctaHref,
      targets: normalizeInitialTargets(data.targets),
      reason: "",
    });
  };

  const handleToggleTarget = (key: string) => {
    if (!canManage || isSaving) return;
    const next = toggleAnnouncementTarget(targets, key);
    setValue("targets", next, { shouldDirty: true, shouldValidate: true });
  };

  const targetSummary = (() => {
    if (targets.length === 0) return t("targetsNoneSelected");
    const labels: string[] = [];
    for (const group of ANNOUNCEMENT_TARGET_GROUPS) {
      for (const opt of group.options) {
        if (targets.includes(opt.key)) {
          labels.push(t(opt.labelKey));
        }
      }
    }
    if (labels.length <= 2) return labels.join(", ");
    return t("targetsSelectedCount", { count: labels.length });
  })();

  const submitForm = handleSubmit(async (values) => {
    const payload: UpdateAnnouncementPayload = {
      enabled: values.enabled,
      title: values.title.trim(),
      message: values.message.trim(),
      ctaLabel: values.ctaLabel.trim(),
      ctaHref: values.ctaHref.trim(),
      targets: values.targets,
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
        targets: [...payload.targets],
        reason: "",
      });
      setTargetsOpen(false);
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

      <div className="space-y-1.5">
        <label
          htmlFor="pc-banner-targets-trigger"
          className="block text-xs font-semibold text-ink"
        >
          {t("targetsLabel")}
        </label>
        <input
          type="hidden"
          {...register("targets", {
            validate: (value) =>
              validateAnnouncementTargets(getValues("enabled"), value ?? []) ||
              t("targetsRequired"),
          })}
        />
        <button
          id="pc-banner-targets-trigger"
          type="button"
          disabled={!canManage || isSaving}
          aria-expanded={targetsOpen}
          onClick={() => setTargetsOpen((open) => !open)}
          className="flex h-9 w-full cursor-pointer items-center justify-between gap-2 border border-line bg-white px-3 text-left text-[13px] text-ink transition-colors hover:bg-surface/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="truncate">{targetSummary}</span>
          <ChevronDown
            aria-hidden="true"
            className={`size-4 shrink-0 text-body transition-transform ${
              targetsOpen ? "rotate-180" : ""
            }`}
          />
        </button>
        <p className="text-[11px] text-body">{t("targetsHint")}</p>
        {errors.targets ? (
          <p className="text-xs text-rose-700">{errors.targets.message}</p>
        ) : null}

        {targetsOpen ? (
          <div className="grid gap-3 border border-line bg-surface/20 p-4 md:grid-cols-3">
            {ANNOUNCEMENT_TARGET_GROUPS.map((group) => {
              const groupSelected = targets.includes(group.groupKey);
              return (
                <fieldset
                  key={group.id}
                  className="space-y-2 border border-line bg-white p-3"
                >
                  <legend className="px-1 text-xs font-bold text-ink">
                    {t(group.labelKey)}
                  </legend>
                  <p className="text-[11px] text-body">
                    {t(group.descriptionKey)}
                  </p>
                  <div className="space-y-1.5 pt-1">
                    {group.options.map((opt) => {
                      const checked =
                        groupSelected || targets.includes(opt.key);
                      const disabled =
                        !canManage ||
                        isSaving ||
                        (!opt.isGroup && groupSelected);
                      return (
                        <label
                          key={opt.key}
                          className={`flex items-center gap-2 text-xs ${
                            opt.isGroup
                              ? "border-b border-line pb-1.5 font-semibold text-ink"
                              : "pl-2 text-body"
                          } ${disabled ? "cursor-not-allowed opacity-70" : "cursor-pointer"}`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={disabled}
                            onChange={() => handleToggleTarget(opt.key)}
                            className="size-3.5 accent-ink"
                          />
                          <span>{t(opt.labelKey)}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>
        ) : null}
      </div>

      <div className="border border-line bg-surface/40 p-3">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-body">
          {t("previewLabel")}
        </p>
        {enabled ? (
          <div className="flex w-full flex-wrap items-center justify-center gap-x-2.5 gap-y-1 bg-amber-700 px-4 py-2 text-center text-xs leading-snug text-white sm:text-[13px]">
            <Megaphone aria-hidden="true" className="size-3.5 shrink-0" />
            <p className="font-medium">
              {title ? <span className="font-bold">{title}</span> : null}
              {title && message ? <span className="mx-1.5">—</span> : null}
              {message ? <span>{message}</span> : null}
            </p>
            {ctaLabel && ctaHref ? (
              <span className="shrink-0 font-semibold underline underline-offset-2">
                {ctaLabel}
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
