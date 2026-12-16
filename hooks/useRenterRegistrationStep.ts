import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import {
  useRegisterLandlordRenterManually,
  useStartLandlordRenterInvitation,
} from "@/hooks/mutate/useRenterInvitation";
import type { RenterRegistrationOutcome } from "@/components/dashboard/landlord/renters/invitation/RenterInvitationFeedback";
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

export type OnboardingRenterMethod = "invitation" | "manual" | "existing";

export function useRenterRegistrationStep(onInvitationStarted: (requestId: string) => void) {
  const t = useTranslations("landlord.renters.invitation");
  const startInvitation = useStartLandlordRenterInvitation();
  const registerManually = useRegisterLandlordRenterManually();
  const idempotencyKeyRef = useRef<{ signature: string; key: string } | null>(null);
  const inFlightRef = useRef(false);

  const [method, setMethod] = useState<OnboardingRenterMethod>("invitation");
  const [result, setResult] = useState<RenterRegistrationOutcome | null>(null);
  const [submissionError, setSubmissionError] = useState<LandlordRenterInvitationError | null>(null);

  const form = useForm<LandlordRenterInvitationFormInput>({
    defaultValues: EMPTY_LANDLORD_RENTER_INVITATION_FORM,
  });

  const isSubmitting = startInvitation.isPending || registerManually.isPending;

  function handleMethodChange(next: OnboardingRenterMethod) {
    if (isSubmitting || next === method) return;
    setMethod(next);
    setResult(null);
    setSubmissionError(null);
    form.clearErrors();
  }

  async function onSubmit(values: LandlordRenterInvitationFormInput) {
    if (inFlightRef.current || isSubmitting || method === "existing") return;
    form.clearErrors();
    setSubmissionError(null);

    const fieldErrors = validateLandlordRenterInvitationInput(values);
    const entries = Object.entries(fieldErrors) as Array<
      [keyof LandlordRenterInvitationFormInput, LandlordRenterInvitationFieldErrorCode]
    >;
    if (entries.length > 0) {
      for (const [field, code] of entries) {
        form.setError(field, { type: "validate", message: t(LANDLORD_RENTER_INVITATION_FIELD_ERROR_KEYS[code]) });
      }
      return;
    }

    const identity = normalizeLandlordRenterInvitationIdentity(values);
    const signature = `${method}:${buildInvitationIdentitySignature(identity)}`;
    const key =
      idempotencyKeyRef.current?.signature === signature
        ? idempotencyKeyRef.current.key
        : crypto.randomUUID();
    idempotencyKeyRef.current = { signature, key };
    inFlightRef.current = true;

    try {
      if (method === "manual") {
        const data = await registerManually.mutateAsync({ identity, idempotencyKey: key });
        setResult({ method: "manual", data });
        if (data.associationStatus === "PENDING_CONSENT") {
          onInvitationStarted(data.requestId);
        }
      } else {
        const data = await startInvitation.mutateAsync({ identity, idempotencyKey: key });
        setResult({ method: "invitation", data });
        onInvitationStarted(data.requestId);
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

  function clearIdempotencyKey() {
    idempotencyKeyRef.current = null;
  }

  function handleReset() {
    idempotencyKeyRef.current = null;
    setResult(null);
    setSubmissionError(null);
    form.reset(EMPTY_LANDLORD_RENTER_INVITATION_FORM);
  }

  return { method, result, submissionError, form, isSubmitting, handleMethodChange, onSubmit, handleReset, clearIdempotencyKey };
}
