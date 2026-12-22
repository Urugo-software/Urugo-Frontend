"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  useConfirmRenterEmailLink,
  useResendRenterInvitation,
} from "@/hooks/mutate/useRenterInvitation";
import {
  getRenterInvitationContext,
  type RenterInvitationContext,
} from "@/services/registration.service";
import {
  isValidRenterActivationPassword,
  parseRenterInvitationHash,
  RegistrationCooldownError,
  RegistrationInvitationRejectedError,
  RegistrationLinkingConflictError,
  RegistrationIdentityConflictError,
} from "@/utils/renter-invitation";

export type RenterInvitationActivationStage = "loading" | "invalid" | "resent" | "confirm" | "complete";
export interface RenterIdentityForm { name: string; email: string; phoneNumber: string; nationalId: string }
const EMPTY_IDENTITY: RenterIdentityForm = { name: "", email: "", phoneNumber: "", nationalId: "" };

export function useRenterInvitationActivation() {
  const t = useTranslations("auth.invitationActivation");
  const [stage, setStage] = useState<RenterInvitationActivationStage>("loading");
  const [context, setContext] = useState<RenterInvitationContext | null>(null);
  const [requestId, setRequestId] = useState("");
  const [capability, setCapability] = useState("");
  const [identity, setIdentity] = useState(EMPTY_IDENTITY);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [editingNationalId, setEditingNationalId] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);
  const pendingTargetRef = useRef<{ requestId: string; capability: string } | null>(null);
  const contextPromiseRef = useRef<{ key: string; promise: Promise<RenterInvitationContext> } | null>(null);
  const submissionInFlightRef = useRef(false);
  const confirm = useConfirmRenterEmailLink();
  const resend = useResendRenterInvitation();

  const clearInvitation = useCallback((next: "invalid" | "resent") => {
    pendingTargetRef.current = null;
    contextPromiseRef.current = null;
    setRequestId(""); setCapability(""); setContext(null);
    setIdentity(EMPTY_IDENTITY); setPassword(""); setConfirmation("");
    setConsentChecked(false); setEditingNationalId(false); setError(null); setStage(next);
  }, []);

  useEffect(() => {
    let active = true;
    const hash = window.location.hash;
    if (hash) {
      const parsed = parseRenterInvitationHash(hash);
      window.history.replaceState(null, "", window.location.pathname);
      if (parsed.status === "invalid") {
        queueMicrotask(() => {
          if (active) { setStage("invalid"); setError(t("invalidLink")); }
        });
        return () => { active = false; };
      }
      if (parsed.status === "valid") pendingTargetRef.current = parsed;
    }
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
    const target = pendingTargetRef.current;
    if (!target) {
      queueMicrotask(() => { if (active) setStage("invalid"); });
      return () => { active = false; };
    }
    const key = `${target.requestId}:${target.capability}`;
    if (contextPromiseRef.current?.key !== key) contextPromiseRef.current = {
      key,
      promise: getRenterInvitationContext({ requestId: target.requestId, capabilityToken: target.capability }),
    };
    pendingTargetRef.current = target;
    void contextPromiseRef.current.promise.then((value) => {
      if (!active) return;
      if (value.status !== "PENDING_CONSENT") throw new RegistrationInvitationRejectedError();
      setContext(value); setRequestId(target.requestId); setCapability(target.capability);
      setIdentity({ ...EMPTY_IDENTITY, name: value.applicant.name, email: value.applicant.email });
      setEditingNationalId(!value.maskedNationalId);
      setStage("confirm"); setError(null);
    }).catch((cause: unknown) => {
      if (!active) return;
      if (cause instanceof RegistrationCooldownError) {
        setError(t("rateLimited", { seconds: cause.retryAfterSeconds }));
        setStage("invalid");
      } else if (cause instanceof RegistrationInvitationRejectedError) {
        clearInvitation("invalid");
        setError(t("activationFailed"));
      } else {
        setError(cause instanceof Error ? cause.message : t("activationFailed"));
        setStage("invalid");
      }
    });
    return () => { active = false; };
  }, [clearInvitation, t]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submissionInFlightRef.current) return;
    if (!context || !consentChecked) { setError(t("consentRequired")); return; }
    const nationalId = identity.nationalId.trim();
    const needsNationalIdInput = !context.maskedNationalId || editingNationalId;
    if (context.accountMode === "NEW_ACCOUNT") {
      if (
        !identity.name.trim() ||
        !/^\+?\d{7,15}$/.test(identity.phoneNumber.replace(/[\s().-]/g, "")) ||
        (needsNationalIdInput && !/^\d{16}$/.test(nationalId))
      ) {
        setError(t("identityRequired")); return;
      }
      if (!isValidRenterActivationPassword(password) || password !== confirmation) {
        setError(password !== confirmation ? t("passwordMismatch") : t("passwordRequirements")); return;
      }
    }
    setError(null);
    submissionInFlightRef.current = true;
    try {
      await confirm.mutateAsync({
        requestId, capabilityToken: capability, accountMode: context.accountMode, confirmed: true,
        ...(context.accountMode === "NEW_ACCOUNT"
          ? {
              identity: {
                name: identity.name,
                email: identity.email,
                phoneNumber: identity.phoneNumber,
                ...(needsNationalIdInput ? { nationalId } : {}),
              },
              password,
              confirmation,
            }
          : {}),
      });
      confirm.reset();
      pendingTargetRef.current = null;
      contextPromiseRef.current = null;
      setCapability(""); setRequestId(""); setConsentChecked(false); setStage("complete");
      setIdentity(EMPTY_IDENTITY); setPassword(""); setConfirmation("");
    } catch (cause) {
      if (cause instanceof RegistrationCooldownError) setError(t("rateLimited", { seconds: cause.retryAfterSeconds }));
      else if (cause instanceof RegistrationLinkingConflictError) setError(
        cause.code === "ALREADY_ASSOCIATED" ? t("alreadyAssociated") : t("selfRentingNotAllowed"),
      );
      else if (cause instanceof RegistrationIdentityConflictError) setError(t("identityConflict"));
      else if (cause instanceof RegistrationInvitationRejectedError) {
        clearInvitation("invalid"); setError(t("activationFailed"));
      } else setError(cause instanceof Error ? cause.message : t("activationFailed"));
    } finally {
      submissionInFlightRef.current = false;
    }
  };

  const resendLink = async () => {
    if (submissionInFlightRef.current) return;
    submissionInFlightRef.current = true;
    setError(null);
    try {
      await resend.mutateAsync({ requestId, capabilityToken: capability });
      resend.reset();
      clearInvitation("resent");
    }
    catch (cause) {
      if (cause instanceof RegistrationCooldownError) {
        setResendSeconds(cause.retryAfterSeconds); setError(t("resendCooldown", { seconds: cause.retryAfterSeconds }));
      } else if (cause instanceof RegistrationInvitationRejectedError) {
        clearInvitation("invalid"); setError(t("activationFailed"));
      } else setError(cause instanceof Error ? cause.message : t("resendFailed"));
    } finally {
      submissionInFlightRef.current = false;
    }
  };

  return {
    stage, context, identity, setIdentity, password, setPassword, confirmation, setConfirmation,
    consentChecked, setConsentChecked, editingNationalId, setEditingNationalId, error, resendSeconds,
    isBusy: confirm.isPending || resend.isPending,
    isConfirming: confirm.isPending, isResending: resend.isPending, submit, resendLink,
  };
}
