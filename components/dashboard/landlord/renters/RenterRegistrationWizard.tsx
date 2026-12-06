"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { Info, MailCheck, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useRegisterLandlordRenterManually, useStartLandlordRenterInvitation } from "@/hooks/mutate/useRenterInvitation";
import {
  buildInvitationIdentitySignature,
  EMPTY_LANDLORD_RENTER_INVITATION_FORM,
  LANDLORD_RENTER_INVITATION_FIELD_ERROR_KEYS,
  LandlordRenterInvitationError,
  normalizeLandlordRenterInvitationIdentity,
  validateLandlordRenterInvitationInput,
  type LandlordRenterInvitationFieldErrorCode,
  type LandlordRenterInvitationFormInput,
} from "@/utils/renter-invitation";
import { RenterInvitationFeedback, type RenterRegistrationOutcome } from "./invitation/RenterInvitationFeedback";
import { RenterInvitationFormFields } from "./invitation/RenterInvitationFormFields";
import { RenterMethodSelector, type RenterRegistrationMethod } from "./invitation/RenterMethodSelector";

export function RenterRegistrationWizard() {
  const t = useTranslations("landlord.renters.invitation");
  const startInvitation = useStartLandlordRenterInvitation();
  const registerManually = useRegisterLandlordRenterManually();
  const idempotencyKeyRef = useRef<{ signature: string; key: string } | null>(null);
  const inFlightRef = useRef(false);
  const [method, setMethod] = useState<RenterRegistrationMethod>("invitation");
  const [result, setResult] = useState<RenterRegistrationOutcome | null>(null);
  const [submissionError, setSubmissionError] = useState<LandlordRenterInvitationError | null>(null);

  const { register, handleSubmit, setError, clearErrors, reset, formState: { errors } } =
    useForm<LandlordRenterInvitationFormInput>({ defaultValues: EMPTY_LANDLORD_RENTER_INVITATION_FORM });

  const isSubmitting = startInvitation.isPending || registerManually.isPending;

  function handleMethodChange(nextMethod: RenterRegistrationMethod) {
    if (isSubmitting || nextMethod === method) return;
    setMethod(nextMethod);
    setResult(null);
    setSubmissionError(null);
    clearErrors();
  }

  async function onSubmit(values: LandlordRenterInvitationFormInput) {
    if (inFlightRef.current || isSubmitting) return;
    clearErrors();
    setSubmissionError(null);

    const fieldErrors = validateLandlordRenterInvitationInput(values);
    const entries = Object.entries(fieldErrors) as Array<[keyof LandlordRenterInvitationFormInput, LandlordRenterInvitationFieldErrorCode]>;
    if (entries.length > 0) {
      for (const [field, code] of entries) {
        setError(field, { type: "validate", message: t(LANDLORD_RENTER_INVITATION_FIELD_ERROR_KEYS[code]) });
      }
      return;
    }

    const identity = normalizeLandlordRenterInvitationIdentity(values);
    const signature = `${method}:${buildInvitationIdentitySignature(identity)}`;
    const key = idempotencyKeyRef.current?.signature === signature ? idempotencyKeyRef.current.key : crypto.randomUUID();
    idempotencyKeyRef.current = { signature, key };
    inFlightRef.current = true;

    try {
      if (method === "manual") {
        const data = await registerManually.mutateAsync({ identity, idempotencyKey: key });
        setResult({ method: "manual", data });
      } else {
        const data = await startInvitation.mutateAsync({ identity, idempotencyKey: key });
        setResult({ method: "invitation", data });
      }
    } catch (error) {
      const typed =
        error instanceof LandlordRenterInvitationError
          ? error
          : new LandlordRenterInvitationError("UNEXPECTED_RESPONSE", t("errors.unexpected"));
      if (typed.code === "IDEMPOTENCY_KEY_REUSED") idempotencyKeyRef.current = null;
      setSubmissionError(typed);
    } finally {
      inFlightRef.current = false;
    }
  }

  function handleReset() {
    idempotencyKeyRef.current = null;
    setResult(null);
    setSubmissionError(null);
    reset(EMPTY_LANDLORD_RENTER_INVITATION_FORM);
  }

  const isManual = method === "manual";
  const SubmitIcon = isManual ? UserPlus : MailCheck;

  return (
    <div className="border border-line bg-white p-5 shadow-2xs sm:p-8 md:p-10">
      <div className="max-w-2xl space-y-6">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{t("title")}</h1>
          <p className="text-sm text-body">{t("subtitle")}</p>
        </div>
        <RenterMethodSelector method={method} onChange={handleMethodChange} disabled={isSubmitting} />
        <div className="flex items-start gap-2.5 border border-line bg-surface/40 p-3.5 text-xs leading-relaxed text-body">
          <Info className="mt-0.5 size-4 shrink-0 text-faint" />
          <p>{isManual ? t("manual.scopeNote") : t("scopeNote")}</p>
        </div>
        <RenterInvitationFeedback result={result} error={submissionError} onReset={handleReset} />
        {!result && (
          <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="space-y-6">
            <RenterInvitationFormFields register={register} errors={errors} disabled={isSubmitting} />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
              <Link href="/landlord/renters" className="text-xs font-semibold text-faint hover:text-ink">{t("cancel")}</Link>
              <Button type="submit" disabled={isSubmitting} className="h-10 cursor-pointer gap-2 rounded-none bg-ink px-5 text-xs font-semibold text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-60">
                <SubmitIcon aria-hidden="true" className="size-4" />
                <span>{isSubmitting ? t(isManual ? "manual.submitting" : "submitting") : t(isManual ? "manual.submit" : "submit")}</span>
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
