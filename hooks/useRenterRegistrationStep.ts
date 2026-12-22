import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslations } from "next-intl";
import {
  useRegisterLandlordRenterManually,
  useStartLandlordRenterIdLookup,
  useStartLandlordRenterInvitation,
} from "@/hooks/mutate/useRenterInvitation";
import type { RenterRegistrationOutcome } from "@/components/dashboard/landlord/renters/invitation/RenterInvitationFeedback";
import {
  buildInvitationIdentitySignature,
  EMPTY_LANDLORD_RENTER_INVITATION_FORM,
  LANDLORD_RENTER_INVITATION_FIELD_ERROR_KEYS,
  LandlordRenterInvitationError,
  normalizeLandlordRenterInvitationIdentity,
  validateLandlordRenterInvitationEmailAndIdInput,
  validateLandlordRenterInvitationInput,
  validateRenterNationalIdInput,
  type LandlordRenterInvitationFieldErrorCode,
  type LandlordRenterInvitationFormInput,
} from "@/utils/renter-invitation";

export type OnboardingRenterMethod = "invitation" | "manual" | "existing";

export function useRenterRegistrationStep(onInvitationStarted: (requestId: string) => void) {
  const t = useTranslations("landlord.renters.invitation");
  const identify = useStartLandlordRenterIdLookup();
  const startInvitation = useStartLandlordRenterInvitation();
  const registerManually = useRegisterLandlordRenterManually();
  const idempotencyKeyRef = useRef<{ signature: string; key: string } | null>(null);
  const inFlightRef = useRef(false);
  const [method, setMethod] = useState<OnboardingRenterMethod>("invitation");
  const [identifiedNationalId, setIdentifiedNationalId] = useState<string | null>(null);
  const [result, setResult] = useState<RenterRegistrationOutcome | null>(null);
  const [submissionError, setSubmissionError] = useState<LandlordRenterInvitationError | null>(null);
  const form = useForm<LandlordRenterInvitationFormInput>({ defaultValues: EMPTY_LANDLORD_RENTER_INVITATION_FORM });
  const watchedNationalId = useWatch({ control: form.control, name: "nationalId" });
  const normalizedId = watchedNationalId.trim().replace(/\s+/g, "");
  const detailsVisible = Boolean(normalizedId && identifiedNationalId === normalizedId);
  const isSubmitting = identify.isPending || startInvitation.isPending || registerManually.isPending;

  function handleMethodChange(next: OnboardingRenterMethod) {
    if (isSubmitting || next === method) return;
    setMethod(next);
    setIdentifiedNationalId(null);
    setResult(null);
    setSubmissionError(null);
    form.clearErrors();
  }

  function setFieldErrors(errors: ReturnType<typeof validateLandlordRenterInvitationInput>) {
    for (const [field, code] of Object.entries(errors) as Array<
      [keyof LandlordRenterInvitationFormInput, LandlordRenterInvitationFieldErrorCode]
    >) {
      form.setError(field, { type: "validate", message: t(LANDLORD_RENTER_INVITATION_FIELD_ERROR_KEYS[code]) });
    }
  }

  async function lookupIdentity(nationalId: string) {
    const signature = `lookup:${nationalId}`;
    const key = idempotencyKeyRef.current?.signature === signature
      ? idempotencyKeyRef.current.key : crypto.randomUUID();
    idempotencyKeyRef.current = { signature, key };
    try {
      const lookup = await identify.mutateAsync({ nationalId, idempotencyKey: key });
      if (lookup.accountFound) {
        setResult({ method: "existing", data: lookup });
        onInvitationStarted(lookup.requestId);
        return;
      }
      setIdentifiedNationalId(nationalId);
    } finally {
      identify.reset();
    }
  }

  async function onSubmit(values: LandlordRenterInvitationFormInput) {
    if (inFlightRef.current || isSubmitting || method === "existing") return;
    form.clearErrors();
    setSubmissionError(null);
    const idErrors = validateRenterNationalIdInput(values.nationalId);
    if (idErrors.nationalId) {
      setFieldErrors(idErrors);
      return;
    }
    const nationalId = values.nationalId.trim().replace(/\s+/g, "");
    inFlightRef.current = true;
    try {
      if (identifiedNationalId !== nationalId) {
        setIdentifiedNationalId(null);
        form.setValue("name", "");
        form.setValue("email", "");
        form.setValue("phoneNumber", "");
        await lookupIdentity(nationalId);
        return;
      }

      const fieldErrors = validateLandlordRenterInvitationEmailAndIdInput(values);
      if (Object.keys(fieldErrors).length) {
        setFieldErrors(fieldErrors);
        return;
      }
      const identity = normalizeLandlordRenterInvitationIdentity({
        name: "",
        email: values.email,
        phoneNumber: "",
        nationalId: values.nationalId,
      });
      const signature = `${method}:${buildInvitationIdentitySignature(identity)}`;
      const key = idempotencyKeyRef.current?.signature === signature
        ? idempotencyKeyRef.current.key : crypto.randomUUID();
      idempotencyKeyRef.current = { signature, key };
      if (method === "manual") {
        const data = await registerManually.mutateAsync({ identity, idempotencyKey: key });
        setResult({ method: "manual", data });
        if (data.associationStatus === "PENDING_CONSENT") onInvitationStarted(data.requestId);
      } else {
        const data = await startInvitation.mutateAsync({ identity, idempotencyKey: key });
        setResult({ method: "invitation", data });
        onInvitationStarted(data.requestId);
      }
    } catch (error) {
      const typed = error instanceof LandlordRenterInvitationError
        ? error : new LandlordRenterInvitationError("UNEXPECTED_RESPONSE", t("errors.unexpected"));
      if (typed.code === "IDEMPOTENCY_KEY_REUSED") idempotencyKeyRef.current = null;
      setSubmissionError(typed);
    } finally {
      inFlightRef.current = false;
    }
  }

  function clearIdempotencyKey() { idempotencyKeyRef.current = null; }
  function handleReset() {
    idempotencyKeyRef.current = null;
    setIdentifiedNationalId(null);
    setResult(null);
    setSubmissionError(null);
    form.reset(EMPTY_LANDLORD_RENTER_INVITATION_FORM);
  }

  return { method, result, submissionError, form, isSubmitting, detailsVisible, handleMethodChange, onSubmit, handleReset, clearIdempotencyKey };
}

export type RenterRegistrationStepState = ReturnType<typeof useRenterRegistrationStep>;
