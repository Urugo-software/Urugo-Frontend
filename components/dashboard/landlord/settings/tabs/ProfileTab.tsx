"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  useLandlordContactVisibility,
  useLandlordProfile,
  useUpdateLandlordContactVisibility,
  useUpdateLandlordProfile,
} from "@/hooks/query/landlord-account.hooks";
import { createProfileSubmit, type ProfileFormValues } from "./profile-submit";

export function ProfileTab({ onSave }: { onSave: () => void }) {
  const t = useTranslations("landlord.settings.profile");
  const profileQ = useLandlordProfile();
  const visibilityQ = useLandlordContactVisibility();
  const updateProfile = useUpdateLandlordProfile();
  const updateVisibility = useUpdateLandlordContactVisibility();

  const { register, handleSubmit, reset, resetField, formState: { errors, isSubmitting, isDirty } } = useForm<ProfileFormValues>({
    defaultValues: { name: "", phoneNumber: "", showPublicContact: false },
  });

  // Never let a background refetch overwrite unsaved edits.
  useEffect(() => {
    if (!profileQ.data || !visibilityQ.data || isDirty) return;
    reset({
      name: profileQ.data.name,
      phoneNumber: profileQ.data.phoneNumber ?? "",
      showPublicContact: visibilityQ.data.showPublicContact,
    });
  }, [profileQ.data, visibilityQ.data, isDirty, reset]);

  if (profileQ.isLoading || visibilityQ.isLoading) return <SectionLoading message={t("loading")} />;
  if (profileQ.isError || visibilityQ.isError || !profileQ.data || !visibilityQ.data) {
    return <SectionError message={t("loadError")} onRetry={() => { void profileQ.refetch(); void visibilityQ.refetch(); }} />;
  }

  const profile = profileQ.data;
  const visibility = visibilityQ.data;
  const busy = isSubmitting || updateProfile.isPending || updateVisibility.isPending;

  const onSubmit = createProfileSubmit({
    profile,
    visibility,
    saveProfile: updateProfile.mutateAsync,
    saveVisibility: updateVisibility.mutateAsync,
    resetField,
    t: (key) => t(key as Parameters<typeof t>[0]),
    onSave,
  });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-6">
      <div className="border-b border-line pb-5">
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-[22px]">{t("title")}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-body">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor="settings-name" className="text-[13px] font-semibold text-ink">
            {t("fullNameLabel")} <span className="text-rose-600">*</span>
          </FieldLabel>
          <Input id="settings-name" className="h-11 rounded-none bg-white px-3 text-sm" aria-invalid={!!errors.name} {...register("name", { validate: (v) => v.trim().length >= 2 || t("fullNameRequired") })} />
          <FieldError>{errors.name?.message}</FieldError>
        </Field>

        <Field>
          <FieldLabel htmlFor="settings-email" className="text-[13px] font-semibold text-ink">
            {t("emailLabel")}
          </FieldLabel>
          <Input id="settings-email" type="email" value={profile.email} readOnly disabled className="h-11 rounded-none bg-surface/60 px-3 text-sm text-body" />
          <p className="text-xs leading-relaxed text-faint">{t("emailImmutableNote")}</p>
        </Field>

        <Field>
          <FieldLabel htmlFor="settings-phone" className="text-[13px] font-semibold text-ink">
            {t("phoneLabel")} <span className="text-rose-600">*</span>
          </FieldLabel>
          <Input id="settings-phone" type="tel" className="h-11 rounded-none bg-white px-3 text-sm" aria-invalid={!!errors.phoneNumber} {...register("phoneNumber", { validate: (v) => v.replace(/\D/g, "").length >= 9 || t("phoneInvalid") })} />
          <FieldError>{errors.phoneNumber?.message}</FieldError>
        </Field>
      </div>

      <fieldset className="space-y-3 border-t border-line pt-6">
        <legend className="text-xs font-semibold uppercase tracking-wider text-faint">{t("visibilityLegend")}</legend>
        <label className="flex cursor-pointer items-start justify-between gap-4 border border-line bg-surface/50 p-4 transition-colors hover:border-ink/25 sm:p-5">
          <div className="space-y-1">
            <span className="block text-sm font-semibold text-ink">{t("showPublicContactTitle")}</span>
            <span className="block text-[13px] leading-relaxed text-body">{t("showPublicContactDesc")}</span>
          </div>
          <input type="checkbox" className="mt-1 size-4 shrink-0 cursor-pointer accent-brand" {...register("showPublicContact")} />
        </label>
      </fieldset>

      <div className="flex justify-end border-t border-line pt-5">
        <Button type="submit" disabled={busy} className="h-10 w-full cursor-pointer rounded-none px-6 text-[13px] font-semibold sm:w-auto">
          {busy ? t("savingBtn") : t("saveBtn")}
        </Button>
      </div>
    </form>
  );
}
