import Link from "next/link";
import { MailCheck, Search, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { RenterRegistrationStepState } from "@/hooks/useRenterRegistrationStep";
import { RenterInvitationFormFields } from "../invitation/RenterInvitationFormFields";

interface RenterRegistrationFormProps {
  state: RenterRegistrationStepState;
  isManual: boolean;
}

export function RenterRegistrationForm({ state, isManual }: RenterRegistrationFormProps) {
  const t = useTranslations("landlord.renters.invitation");
  const SubmitIcon = state.detailsVisible ? (isManual ? UserPlus : MailCheck) : Search;
  return (
    <form
      onSubmit={(event) => void state.form.handleSubmit(state.onSubmit)(event)}
      noValidate
      className="space-y-6 border border-line bg-surface/20 p-5 sm:p-6"
    >
      <RenterInvitationFormFields
        register={state.form.register}
        errors={state.form.formState.errors}
        disabled={state.isSubmitting}
        showRegistrationDetails={state.detailsVisible}
      />
      {state.detailsVisible && (
        <p className="text-xs leading-relaxed text-body">{t("noAccountFound")}</p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <Link
          href="/landlord/renters"
          className="text-xs font-semibold text-faint transition-colors hover:text-ink"
        >
          {t("cancel")}
        </Link>
        <Button
          type="submit"
          disabled={state.isSubmitting}
          className="group h-10 cursor-pointer gap-2 rounded-none bg-ink px-5 text-xs font-semibold text-white hover:bg-black disabled:opacity-60"
        >
          <SubmitIcon aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:scale-110" />
          <span>
            {state.isSubmitting
              ? t(state.detailsVisible ? (isManual ? "manual.submitting" : "submitting") : "checkingNationalId")
              : t(state.detailsVisible ? (isManual ? "manual.submit" : "submit") : "checkNationalId")}
          </span>
        </Button>
      </div>
    </form>
  );
}
