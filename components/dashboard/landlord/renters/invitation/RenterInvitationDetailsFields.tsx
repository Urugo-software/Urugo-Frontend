import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { LandlordRenterInvitationFormInput } from "@/utils/renter-invitation";

interface RenterInvitationDetailsFieldsProps {
  register: UseFormRegister<LandlordRenterInvitationFormInput>;
  errors: FieldErrors<LandlordRenterInvitationFormInput>;
  disabled: boolean;
}

export function RenterInvitationDetailsFields({
  register,
  errors,
  disabled,
}: RenterInvitationDetailsFieldsProps) {
  const t = useTranslations("landlord.renters.invitation");
  return (
    <Field className="space-y-1.5 sm:col-span-2">
      <FieldLabel
        htmlFor="renter-invitation-email"
        className="text-[12.5px] font-semibold uppercase tracking-wider text-faint"
      >
        {t("fields.emailLabel")} <span className="text-red-600">*</span>
      </FieldLabel>
      <Input
        id="renter-invitation-email"
        type="email"
        autoComplete="email"
        disabled={disabled}
        aria-invalid={Boolean(errors.email)}
        placeholder={t("fields.emailPlaceholder")}
        {...register("email")}
        className="h-10 rounded-none border-line text-[13px]"
      />
      {errors.email?.message && (
        <FieldError className="text-[12.5px] text-red-600">
          {errors.email.message}
        </FieldError>
      )}
    </Field>
  );
}
