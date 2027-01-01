"use client";

import type { UseFormRegister, FieldErrors } from "react-hook-form";
import { ExternalLink } from "lucide-react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import type { PublicSettingsFormValues } from "./types";

interface PublicAnnouncementSectionProps {
  register: UseFormRegister<PublicSettingsFormValues>;
  errors: FieldErrors<PublicSettingsFormValues>;
  enabled: boolean;
  title: string;
  message: string;
  ctaLabel: string;
  ctaHref: string;
}

export function PublicAnnouncementSection({
  register,
  errors,
  enabled,
  title,
  message,
  ctaLabel,
  ctaHref,
}: PublicAnnouncementSectionProps) {
  const t = useTranslations("admin.publicContent");

  return (
    <section className="space-y-4 border border-line bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
        <div className="space-y-0.5">
          <h3 className="text-[13px] font-bold text-ink">{t("announcementTitle")}</h3>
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
              {...register("enabled")}
              className="size-4 accent-ink"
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
            {...register("title", { required: t("titleRequired") })}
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
            {...register("ctaLabel")}
            placeholder={t("bannerCtaLabelPlaceholder")}
            className="mt-1 h-9 rounded-none border-line bg-white text-[13px]"
          />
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
            {...register("message", { required: t("messageRequired") })}
            className="mt-1 h-9 rounded-none border-line bg-white text-[13px]"
          />
          {errors.message ? (
            <p className="mt-1 text-xs text-rose-700">{errors.message.message}</p>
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
            {...register("ctaHref")}
            placeholder="/properties"
            className="mt-1 h-9 rounded-none border-line bg-white font-mono text-xs"
          />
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
    </section>
  );
}
