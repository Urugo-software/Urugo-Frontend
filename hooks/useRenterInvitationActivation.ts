"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  useActivateRenterInvitation,
  useResendRenterInvitation,
  useVerifyRenterInvitation,
} from "@/hooks/mutate/useRenterInvitation";
import {
  RegistrationCodeRejectedError,
  RegistrationCooldownError,
  RegistrationInvitationRejectedError,
  isValidRenterActivationPassword,
  isValidRenterInvitationCode,
  parseRenterInvitationHash,
} from "@/utils/renter-invitation";
import type { ActivationStage } from "@/components/platform/auth/invitation/InvitationStepIndicator";

export function useRenterInvitationActivation() {
  const t = useTranslations("auth.invitationActivation");
  const [stage, setStage] = useState<ActivationStage>("invalid");
  const [requestId, setRequestId] = useState("");
  const [capability, setCapability] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);

  const verify = useVerifyRenterInvitation();
  const resend = useResendRenterInvitation();
  const activate = useActivateRenterInvitation();
  const isBusy = verify.isPending || resend.isPending || activate.isPending;

  useEffect(() => {
    const rawHash = window.location.hash;
    const hasQuery = Boolean(window.location.search);
    if (rawHash || hasQuery) {
      window.history.replaceState(null, "", window.location.pathname);
    }
    const parsed = parseRenterInvitationHash(rawHash);
    if (parsed.status === "valid") {
      queueMicrotask(() => {
        setRequestId(parsed.requestId);
        setCapability(parsed.capability);
        setError(null);
        setNotice(null);
        setStage("verify");
      });
    } else if (parsed.status === "invalid") {
      queueMicrotask(() => {
        setStage("invalid");
        setError(t("invalidLink"));
      });
    }
  }, [t]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  const clearInvitation = (nextStage: "invalid" | "resent" = "invalid") => {
    setCapability("");
    setRequestId("");
    setCode("");
    setPassword("");
    setConfirmation("");
    setError(null);
    setNotice(null);
    setResendSeconds(0);
    setStage(nextStage);
  };

  const verifyCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    if (!isValidRenterInvitationCode(code)) {
      setError(t("invalidCodeFormat"));
      return;
    }
    setError(null);
    try {
      await verify.mutateAsync({ requestId, capabilityToken: capability, code });
      setCode("");
      setStage("password");
    } catch (cause) {
      if (cause instanceof RegistrationCodeRejectedError) {
        setError(t("verificationFailed"));
      } else if (cause instanceof RegistrationInvitationRejectedError) {
        clearInvitation("invalid");
        setError(t("activationFailed"));
      } else if (cause instanceof RegistrationCooldownError) {
        setError(t("rateLimited", { seconds: cause.retryAfterSeconds }));
      } else {
        setError(cause instanceof Error ? cause.message : t("verificationFailed"));
      }
    }
  };

  const resendCode = async () => {
    setError(null);
    setNotice(null);
    try {
      await resend.mutateAsync({ requestId, capabilityToken: capability });
      clearInvitation("resent");
      setNotice(t("resendQueued"));
      setResendSeconds(60);
    } catch (cause) {
      if (cause instanceof RegistrationCooldownError) {
        setError(t("resendCooldown", { seconds: cause.retryAfterSeconds }));
        setResendSeconds(cause.retryAfterSeconds);
      } else if (cause instanceof RegistrationInvitationRejectedError) {
        clearInvitation("invalid");
        setError(t("activationFailed"));
      } else {
        setError(cause instanceof Error ? cause.message : t("resendFailed"));
      }
    }
  };

  const establishPassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidRenterActivationPassword(password)) {
      setError(t("passwordRequirements"));
      return;
    }
    if (password !== confirmation) {
      setError(t("passwordMismatch"));
      return;
    }
    setError(null);
    try {
      await activate.mutateAsync({ requestId, capabilityToken: capability, password, confirmation });
      setCapability("");
      setRequestId("");
      setPassword("");
      setConfirmation("");
      setStage("complete");
    } catch (cause) {
      if (cause instanceof RegistrationCooldownError) {
        setError(t("rateLimited", { seconds: cause.retryAfterSeconds }));
        return;
      }
      clearInvitation("invalid");
      setError(
        cause instanceof RegistrationInvitationRejectedError
          ? t("activationFailed")
          : cause instanceof Error
            ? cause.message
            : t("activationFailed"),
      );
    }
  };

  return {
    stage,
    code,
    setCode,
    password,
    setPassword,
    confirmation,
    setConfirmation,
    error,
    notice,
    resendSeconds,
    isBusy,
    isVerifying: verify.isPending,
    isResending: resend.isPending,
    isActivating: activate.isPending,
    verifyCode,
    resendCode,
    establishPassword,
  };
}
