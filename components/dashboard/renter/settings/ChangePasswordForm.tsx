"use client";

import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useChangeRenterPassword } from "@/hooks/query/renter.hooks";
import { extractApiErrorMessage } from "@/utils/rental-debt";
import { RENTER_PASSWORD_POLICY_REGEX } from "@/utils/renter-core";

interface PasswordInputs {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export function ChangePasswordForm() {
  const t = useTranslations("renter.settings.password");
  const changePasswordMutation = useChangeRenterPassword();
  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PasswordInputs>({
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const busy = isSubmitting || changePasswordMutation.isPending;

  const onSubmit = async (values: PasswordInputs) => {
    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      toast.success(t("toastSuccess"));
      reset();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("updateError")));
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Field>
        <FieldLabel htmlFor="renter-current-password">{t("currentLabel")}</FieldLabel>
        <Input
          id="renter-current-password"
          type="password"
          autoComplete="current-password"
          aria-invalid={Boolean(errors.currentPassword)}
          placeholder={t("currentPlaceholder")}
          className="h-10 rounded-none border-line bg-white"
          {...register("currentPassword", { validate: (v) => v.length > 0 || t("currentRequired") })}
        />
        <FieldError errors={[errors.currentPassword]} />
      </Field>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="renter-new-password">{t("newLabel")}</FieldLabel>
          <Input
            id="renter-new-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.newPassword)}
            placeholder={t("newPlaceholder")}
            className="h-10 rounded-none border-line bg-white"
            {...register("newPassword", {
              validate: (v) =>
                v.length < 8
                  ? t("newMin")
                  : RENTER_PASSWORD_POLICY_REGEX.test(v) || t("newRequirements"),
            })}
          />
          <FieldError errors={[errors.newPassword]} />
        </Field>

        <Field>
          <FieldLabel htmlFor="renter-confirm-password">{t("confirmLabel")}</FieldLabel>
          <Input
            id="renter-confirm-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.confirmPassword)}
            placeholder={t("confirmPlaceholder")}
            className="h-10 rounded-none border-line bg-white"
            {...register("confirmPassword", {
              validate: (v) => v === getValues("newPassword") || t("confirmMismatch"),
            })}
          />
          <FieldError errors={[errors.confirmPassword]} />
        </Field>
      </div>

      <p className="text-xs text-faint">{t("newRequirements")}</p>

      <div>
        <Button type="submit" disabled={busy} className="cursor-pointer rounded-none px-6">
          {busy ? t("updatingButton") : t("updateButton")}
        </Button>
      </div>
    </form>
  );
}
