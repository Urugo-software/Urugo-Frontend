import type { UseFormRegister } from "react-hook-form";
import { useTranslations } from "next-intl";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { LandlordRenterInvitationFormInput } from "@/utils/renter-invitation";

interface RenterNationalIdFieldProps {
  register: UseFormRegister<LandlordRenterInvitationFormInput>;
  error?: string;
  disabled: boolean;
}

export function RenterNationalIdField({ register, error, disabled }: RenterNationalIdFieldProps) {
  const t = useTranslations("landlord.renters.invitation");
  return (
    <Field className="space-y-1.5 sm:col-span-2">
      <FieldLabel htmlFor="renter-invitation-national-id" className="text-[12.5px] font-semibold uppercase tracking-wider text-faint">
        {t("fields.nationalIdLabel")} <span className="text-red-600">*</span>
      </FieldLabel>
      <Input
        id="renter-invitation-national-id"
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={16}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        placeholder={t("fields.nationalIdPlaceholder")}
        {...register("nationalId")}
        className="h-10 rounded-none border-line font-mono text-[13px]"
      />
      {error && <FieldError className="text-[12.5px] text-red-600">{error}</FieldError>}
    </Field>
  );
}
