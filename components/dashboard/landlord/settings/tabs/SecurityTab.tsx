"use client";

import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useChangeLandlordPassword } from "@/hooks/query/landlord-account.hooks";
import { LANDLORD_PASSWORD_POLICY_REGEX } from "@/lib/api/landlord-account.api";
import { extractApiErrorMessage } from "@/utils/rental-debt";

interface SecurityValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export function SecurityTab({ onSave }: { onSave: () => void }) {
  const t = useTranslations("landlord.settings.security");
  const changePasswordMutation = useChangeLandlordPassword();
  const { register, handleSubmit, getValues, reset, formState: { errors, isSubmitting } } = useForm<SecurityValues>({
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const busy = isSubmitting || changePasswordMutation.isPending;

  const onSubmit = async (vals: SecurityValues) => {
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: vals.currentPassword,
        newPassword: vals.newPassword,
        confirmPassword: vals.confirmPassword,
      });
      toast.success(t("toastUpdated"));
      reset();
      onSave();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("updateError")));
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="max-w-xl space-y-6">
      <div className="border-b border-line pb-5">
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-[22px]">{t("title")}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-body">{t("subtitle")}</p>
      </div>

      <div className="space-y-5">
        <Field>
          <FieldLabel htmlFor="current-password" className="text-[13px] font-semibold text-ink">
            {t("currentPasswordLabel")} <span className="text-rose-600">*</span>
          </FieldLabel>
          <Input
            id="current-password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!errors.currentPassword}
            className="h-11 rounded-none bg-white px-3 text-sm"
            {...register("currentPassword", { validate: (v) => v.length > 0 || t("currentPasswordRequired") })}
          />
          <FieldError>{errors.currentPassword?.message}</FieldError>
        </Field>

        <Field>
          <FieldLabel htmlFor="new-password" className="text-[13px] font-semibold text-ink">
            {t("newPasswordLabel")} <span className="text-rose-600">*</span>
          </FieldLabel>
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.newPassword}
            className="h-11 rounded-none bg-white px-3 text-sm"
            {...register("newPassword", {
              validate: (v) =>
                v.length < 8
                  ? t("newPasswordMin")
                  : LANDLORD_PASSWORD_POLICY_REGEX.test(v) || t("newPasswordRequirements"),
            })}
          />
          <p className="text-xs leading-relaxed text-faint">{t("newPasswordRequirements")}</p>
          <FieldError>{errors.newPassword?.message}</FieldError>
        </Field>

        <Field>
          <FieldLabel htmlFor="confirm-password" className="text-[13px] font-semibold text-ink">
            {t("confirmPasswordLabel")} <span className="text-rose-600">*</span>
          </FieldLabel>
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            className="h-11 rounded-none bg-white px-3 text-sm"
            {...register("confirmPassword", { validate: (v) => v === getValues("newPassword") || t("confirmPasswordMismatch") })}
          />
          <FieldError>{errors.confirmPassword?.message}</FieldError>
        </Field>
      </div>

      <div className="flex justify-end border-t border-line pt-5">
        <Button type="submit" disabled={busy} className="h-10 w-full cursor-pointer rounded-none px-6 text-[13px] font-semibold sm:w-auto">
          {busy ? t("updatingBtn") : t("updateBtn")}
        </Button>
      </div>
    </form>
  );
}
