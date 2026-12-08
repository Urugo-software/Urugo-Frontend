import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { useTranslations } from "next-intl";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { LandlordRenterInvitationFormInput } from "@/utils/renter-invitation";

interface RenterInvitationFormFieldsProps {
  register: UseFormRegister<LandlordRenterInvitationFormInput>;
  errors: FieldErrors<LandlordRenterInvitationFormInput>;
  disabled: boolean;
}

export function RenterInvitationFormFields({
  register,
  errors,
  disabled,
}: RenterInvitationFormFieldsProps) {
  const t = useTranslations("landlord.renters.invitation");

  return (
    <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field className="space-y-1.5 sm:col-span-2">
        <FieldLabel
          htmlFor="renter-invitation-name"
          className="text-[12.5px] font-semibold uppercase tracking-wider text-faint"
        >
          {t("fields.nameLabel")} <span className="text-red-600">*</span>
        </FieldLabel>
        <Input
          id="renter-invitation-name"
          type="text"
          autoComplete="name"
          disabled={disabled}
          aria-invalid={Boolean(errors.name)}
          placeholder={t("fields.namePlaceholder")}
          {...register("name")}
          className="h-10 rounded-none border-line text-[13px]"
        />
        {errors.name?.message && (
          <FieldError className="text-[12.5px] text-red-600">
            {errors.name.message}
          </FieldError>
        )}
      </Field>

      <Field className="space-y-1.5">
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

      <Field className="space-y-1.5">
        <FieldLabel
          htmlFor="renter-invitation-phone"
          className="text-[12.5px] font-semibold uppercase tracking-wider text-faint"
        >
          {t("fields.phoneLabel")} <span className="text-red-600">*</span>
        </FieldLabel>
        <Input
          id="renter-invitation-phone"
          type="tel"
          autoComplete="tel"
          disabled={disabled}
          aria-invalid={Boolean(errors.phoneNumber)}
          placeholder={t("fields.phonePlaceholder")}
          {...register("phoneNumber")}
          className="h-10 rounded-none border-line text-[13px]"
        />
        {errors.phoneNumber?.message && (
          <FieldError className="text-[12.5px] text-red-600">
            {errors.phoneNumber.message}
          </FieldError>
        )}
      </Field>

      <Field className="space-y-1.5 sm:col-span-2">
        <FieldLabel
          htmlFor="renter-invitation-national-id"
          className="text-[12.5px] font-semibold uppercase tracking-wider text-faint"
        >
          {t("fields.nationalIdLabel")} <span className="text-red-600">*</span>
        </FieldLabel>
        <Input
          id="renter-invitation-national-id"
          type="text"
          inputMode="numeric"
          maxLength={16}
          disabled={disabled}
          aria-invalid={Boolean(errors.nationalId)}
          placeholder={t("fields.nationalIdPlaceholder")}
          {...register("nationalId")}
          className="h-10 rounded-none border-line font-mono text-[13px]"
        />
        {errors.nationalId?.message && (
          <FieldError className="text-[12.5px] text-red-600">
            {errors.nationalId.message}
          </FieldError>
        )}
      </Field>
    </FieldGroup>
  );
}
