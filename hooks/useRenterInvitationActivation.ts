"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import {
  useActivateRenterInvitation,
  useResendRenterInvitation,
  useVerifyRenterInvitation,
} from "@/hooks/mutate/useRenterInvitation";
import { logoutUserService } from "@/api/auth.api";
import { AUTH_SESSION_QUERY_KEY, loadAuthSession } from "@/services/auth.service";
import {
  getRenterInvitationContext,
  type RenterInvitationContext,
} from "@/services/registration.service";
import {
  RegistrationAuthenticationRequiredError,
  RegistrationCodeRejectedError,
  RegistrationCooldownError,
  RegistrationInvitationRejectedError,
  RegistrationLinkingConflictError,
  clearPendingInvitationContinuation,
  isValidRenterActivationPassword,
  isValidRenterInvitationCode,
  loadPendingInvitationContinuation,
  parseRenterInvitationHash,
  savePendingInvitationContinuation,
  type PendingInvitationContinuation,
} from "@/utils/renter-invitation";
import { getEffectiveUserRoles } from "@/utils/workspace-roles";
import type { ActivationStage } from "@/components/platform/auth/invitation/InvitationStepIndicator";

export function useRenterInvitationActivation() {
  const t = useTranslations("auth.invitationActivation");
  const router = useRouter();
  const queryClient = useQueryClient();

  const [stage, setStage] = useState<ActivationStage>("loading");
  const [accountMode, setAccountMode] = useState<"NEW_ACCOUNT" | "EXISTING_ACCOUNT">("NEW_ACCOUNT");
  const [requestId, setRequestId] = useState("");
  const [capability, setCapability] = useState("");
  const [code, setCode] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [isSwitchingAccount, setIsSwitchingAccount] = useState(false);
  const [isRefreshingSession, setIsRefreshingSession] = useState(false);

  const pendingTargetRef = useRef<PendingInvitationContinuation | null>(null);
  const contextPromiseRef = useRef<{ key: string; promise: Promise<RenterInvitationContext> } | null>(null);

  const verify = useVerifyRenterInvitation();
  const resend = useResendRenterInvitation();
  const activate = useActivateRenterInvitation();
  const isBusy =
    verify.isPending ||
    resend.isPending ||
    activate.isPending ||
    isSwitchingAccount ||
    isRefreshingSession;

  const clearInvitation = useCallback((nextStage: "invalid" | "resent" = "invalid") => {
    clearPendingInvitationContinuation();
    pendingTargetRef.current = null;
    contextPromiseRef.current = null;
    setCapability("");
    setRequestId("");
    setCode("");
    setConsentChecked(false);
    setPassword("");
    setConfirmation("");
    setError(null);
    setResendSeconds(0);
    setStage(nextStage);
  }, []);

  useEffect(() => {
    let active = true;
    const rawHash = window.location.hash;
    const hasQuery = Boolean(window.location.search);

    if (rawHash) {
      const parsed = parseRenterInvitationHash(rawHash);
      window.history.replaceState(null, "", window.location.pathname);
      if (parsed.status === "invalid") {
        pendingTargetRef.current = null;
        contextPromiseRef.current = null;
        clearPendingInvitationContinuation();
        queueMicrotask(() => {
          if (!active) return;
          setStage("invalid");
          setError(t("invalidLink"));
        });
        return () => { active = false; };
      }
      if (parsed.status === "valid") {
        pendingTargetRef.current = {
          requestId: parsed.requestId,
          capability: parsed.capability,
        };
      }
    } else if (hasQuery) {
      window.history.replaceState(null, "", window.location.pathname);
    }

    const target = pendingTargetRef.current ?? loadPendingInvitationContinuation();

    if (!target) {
      queueMicrotask(() => {
        if (!active) return;
        setStage("invalid");
      });
      return () => { active = false; };
    }

    const targetKey = `${target.requestId}:${target.capability}`;
    if (contextPromiseRef.current?.key !== targetKey) {
      contextPromiseRef.current = {
        key: targetKey,
        promise: getRenterInvitationContext({
          requestId: target.requestId,
          capabilityToken: target.capability,
        }),
      };
    }

    void (async () => {
      try {
        const context = await contextPromiseRef.current!.promise;
        if (!active) return;

        if (context.status !== "PENDING_CONSENT") {
          clearInvitation("invalid");
          setError(t("activationFailed"));
          return;
        }

        setRequestId(target.requestId);
        setCapability(target.capability);
        setAccountMode(context.accountMode);
        setError(null);

        if (context.accountMode === "EXISTING_ACCOUNT") {
          if (context.requiresAuthentication) {
            savePendingInvitationContinuation(target);
            setStage("authRequired");
            return;
          }
          if (context.matchesCurrentSession === false) {
            savePendingInvitationContinuation(target);
            setStage("wrongAccount");
            return;
          }
        }

        clearPendingInvitationContinuation();
        setStage("verify");
      } catch (cause) {
        if (!active) return;
        if (cause instanceof RegistrationCooldownError) {
          setStage("invalid");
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
    })();

    return () => { active = false; };
  }, [clearInvitation, t]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  const signInToContinue = () => {
    savePendingInvitationContinuation({ requestId, capability });
    router.push("/auth/sign-in?next=/auth/activate");
  };

  const switchAccount = async () => {
    setIsSwitchingAccount(true);
    setError(null);
    savePendingInvitationContinuation({ requestId, capability });
    try {
      await logoutUserService();
    } catch {
      // Proceed to sign-in even if session cookie was already cleared.
    } finally {
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, null);
      setIsSwitchingAccount(false);
      router.push("/auth/sign-in?next=/auth/activate");
    }
  };

  const cancelInvitation = () => {
    clearInvitation("invalid");
  };

  const verifyCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidRenterInvitationCode(code)) {
      setError(t("invalidCodeFormat"));
      return;
    }
    if (accountMode === "EXISTING_ACCOUNT" && !consentChecked) {
      setError(t("consentRequired"));
      return;
    }
    setError(null);
    try {
      const result = await verify.mutateAsync({ requestId, capabilityToken: capability, code });
      setCode("");
      if (result.accountMode === "EXISTING_ACCOUNT" || accountMode === "EXISTING_ACCOUNT") {
        setIsRefreshingSession(true);
        try {
          const refreshedUser = await queryClient.fetchQuery({
            queryKey: AUTH_SESSION_QUERY_KEY,
            queryFn: () => loadAuthSession(),
            staleTime: 0,
          });
          if (!getEffectiveUserRoles(refreshedUser).includes("RENTER")) {
            setError(t("sessionRefreshFailed"));
            return;
          }
        } catch {
          setError(t("sessionRefreshFailed"));
          return;
        } finally {
          setIsRefreshingSession(false);
        }

        clearPendingInvitationContinuation();
        pendingTargetRef.current = null;
        contextPromiseRef.current = null;
        setAccountMode("EXISTING_ACCOUNT");
        setCapability("");
        setRequestId("");
        setConsentChecked(false);
        setStage("complete");
        return;
      }
      setStage("password");
    } catch (cause) {
      if (cause instanceof RegistrationAuthenticationRequiredError) {
        savePendingInvitationContinuation({ requestId, capability });
        setStage("authRequired");
      } else if (cause instanceof RegistrationLinkingConflictError) {
        clearInvitation("invalid");
        setError(
          cause.code === "ALREADY_ASSOCIATED"
            ? t("alreadyAssociated")
            : t("selfRentingNotAllowed"),
        );
      } else if (cause instanceof RegistrationCodeRejectedError) {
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
    try {
      await resend.mutateAsync({ requestId, capabilityToken: capability });
      clearInvitation("resent");
      setResendSeconds(60);
    } catch (cause) {
      if (cause instanceof RegistrationAuthenticationRequiredError) {
        savePendingInvitationContinuation({ requestId, capability });
        setStage("authRequired");
      } else if (cause instanceof RegistrationCooldownError) {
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
      clearInvitation("invalid");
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
    accountMode,
    code,
    setCode,
    consentChecked,
    setConsentChecked,
    password,
    setPassword,
    confirmation,
    setConfirmation,
    error,
    resendSeconds,
    isBusy,
    isVerifying: verify.isPending,
    isResending: resend.isPending,
    isActivating: activate.isPending,
    signInToContinue,
    switchAccount,
    cancelInvitation,
    verifyCode,
    resendCode,
    establishPassword,
  };
}
