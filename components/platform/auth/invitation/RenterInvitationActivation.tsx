"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, CheckCircle2, KeyRound } from "lucide-react";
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
  isValidRenterInvitationCapability,
  isValidRenterInvitationCode,
  isValidRenterInvitationReference,
  parseRenterInvitationHash,
} from "@/utils/renter-invitation";
import { InvitationAccessForm } from "./InvitationAccessForm";
import { InvitationCompleteCard } from "./InvitationCompleteCard";
import { InvitationPasswordForm } from "./InvitationPasswordForm";
import { InvitationStepIndicator, type ActivationStage } from "./InvitationStepIndicator";
import { InvitationVerifyForm } from "./InvitationVerifyForm";

export function RenterInvitationActivation() {
  const t = useTranslations("auth.invitationActivation");
  const [stage, setStage] = useState<ActivationStage>("access");
  const [requestIdInput, setRequestIdInput] = useState("");
  const [capabilityInput, setCapabilityInput] = useState("");
  const [requestId, setRequestId] = useState("");
  const [capability, setCapability] = useState("");
  const [fromLink, setFromLink] = useState(false);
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
        setFromLink(true);
        setError(null);
        setStage("verify");
      });
    } else if (parsed.status === "invalid") {
      queueMicrotask(() => {
        setError(t("invalidLink"));
      });
    }
  }, [t]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  const clearInvitation = () => {
    setCapability("");
    setCapabilityInput("");
    setRequestId("");
    setRequestIdInput("");
    setFromLink(false);
    setCode("");
    setPassword("");
    setConfirmation("");
    setError(null);
    setNotice(null);
    setResendSeconds(0);
    setStage("access");
  };

  const acceptInvitation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedRequestId = requestIdInput.trim();
    const normalizedCapability = capabilityInput.trim();
    if (!isValidRenterInvitationReference(normalizedRequestId) || !isValidRenterInvitationCapability(normalizedCapability)) {
      setError(t("invalidAccess"));
      return;
    }
    setRequestId(normalizedRequestId);
    setCapability(normalizedCapability);
    setCapabilityInput("");
    setFromLink(false);
    setError(null);
    setNotice(null);
    setStage("verify");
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
        clearInvitation();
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
      const prevRequestId = requestId;
      clearInvitation();
      setRequestIdInput(prevRequestId);
      setNotice(t("resendQueued"));
      setResendSeconds(60);
    } catch (cause) {
      if (cause instanceof RegistrationCooldownError) {
        setError(t("resendCooldown", { seconds: cause.retryAfterSeconds }));
        setResendSeconds(cause.retryAfterSeconds);
      } else if (cause instanceof RegistrationInvitationRejectedError) {
        clearInvitation();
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
      setCapabilityInput("");
      setPassword("");
      setConfirmation("");
      setStage("complete");
    } catch (cause) {
      if (cause instanceof RegistrationCooldownError) {
        setError(t("rateLimited", { seconds: cause.retryAfterSeconds }));
        return;
      }
      clearInvitation();
      setError(cause instanceof RegistrationInvitationRejectedError ? t("activationFailed") : cause instanceof Error ? cause.message : t("activationFailed"));
    }
  };

  return (
    <section className="w-full max-w-lg border border-line bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center border border-line bg-surface text-brand-blue">
          {stage === "complete" ? <CheckCircle2 aria-hidden="true" className="size-5 text-emerald-700" /> : <KeyRound aria-hidden="true" className="size-5" />}
        </div>
        <div>
          <h1 className="text-xl font-bold text-ink">{t(`stages.${stage}.title`)}</h1>
          <p className="mt-1 text-sm text-body">{t(`stages.${stage}.description`)}</p>
        </div>
      </div>

      <InvitationStepIndicator stage={stage} />

      {stage === "access" && (
        <InvitationAccessForm requestIdInput={requestIdInput} capabilityInput={capabilityInput} onRequestIdChange={setRequestIdInput} onCapabilityChange={setCapabilityInput} onSubmit={acceptInvitation} />
      )}
      {stage === "verify" && (
        <InvitationVerifyForm requestId={requestId} fromLink={fromLink} code={code} isBusy={isBusy} isVerifying={verify.isPending} isResending={resend.isPending} resendSeconds={resendSeconds} onCodeChange={setCode} onSubmit={verifyCode} onResend={resendCode} onClear={clearInvitation} />
      )}
      {stage === "password" && (
        <InvitationPasswordForm password={password} confirmation={confirmation} isBusy={isBusy} isActivating={activate.isPending} onPasswordChange={setPassword} onConfirmationChange={setConfirmation} onSubmit={establishPassword} />
      )}
      {stage === "complete" && <InvitationCompleteCard />}

      {notice && (
        <p role="status" className="mt-4 border border-emerald-200 bg-emerald-50/70 p-3 text-xs leading-relaxed text-emerald-900">
          {notice}
        </p>
      )}
      {error && (
        <div role="alert" className="mt-4 flex items-start gap-2.5 border border-rose-200 bg-rose-50 p-3 text-xs leading-relaxed text-rose-900">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}
    </section>
  );
}
