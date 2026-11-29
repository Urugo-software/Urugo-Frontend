"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { MailCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OtpCodeInput } from "@/components/platform/auth/OtpCodeInput";
import {
  useCompletePublicLandlordRegistration,
  useResendPublicLandlordRegistration,
  useVerifyPublicLandlordRegistration,
} from "@/hooks/mutate/usePublicLandlordRegistration";
import type { LandlordPlan } from "@/types/auth";
import {
  isValidRenterActivationPassword,
  isValidRenterInvitationCode,
  RegistrationCodeRejectedError,
  RegistrationCooldownError,
  RegistrationResendRejectedError,
} from "@/utils/renter-invitation";

type Props = {
  requestId: string;
  email: string;
  selectedPlan: LandlordPlan;
  emailStatus?: "QUEUED" | "RESENT" | "COOLDOWN";
  retryAfterSeconds?: number;
};

export function LandlordRegistrationCompletion({
  requestId,
  email,
  selectedPlan,
  emailStatus = "QUEUED",
  retryAfterSeconds = 0,
}: Props) {
  const t = useTranslations("auth.landlordRegistration");
  const verify = useVerifyPublicLandlordRegistration();
  const resend = useResendPublicLandlordRegistration();
  const complete = useCompletePublicLandlordRegistration();
  const [code, setCode] = useState("");
  const [verificationSucceeded, setVerificationSucceeded] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [stage, setStage] = useState<"verify" | "password" | "complete">(
    "verify",
  );
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(() =>
    emailStatus === "RESENT"
      ? t("registrationResumed")
      : emailStatus === "COOLDOWN"
        ? t("registrationResumeCooldown")
        : null,
  );
  const [resendSeconds, setResendSeconds] = useState(
    emailStatus === "COOLDOWN" ? retryAfterSeconds || 60 : 60,
  );
  const completionStarted = useRef(false);
  const isBusy = verify.isPending || resend.isPending || complete.isPending;

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(
      () => setResendSeconds((seconds) => seconds - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  const verifyEmail = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!isValidRenterInvitationCode(code)) {
      setError(t("invalidCode"));
      return;
    }
    try {
      await verify.mutateAsync({ requestId, code });
      setVerificationSucceeded(true);
      await new Promise((resolve) => window.setTimeout(resolve, 650));
      setStage("password");
    } catch (cause) {
      setVerificationSucceeded(false);
      if (cause instanceof RegistrationCodeRejectedError) {
        setError(t("verificationFailed"));
      } else {
        setError(cause instanceof Error ? cause.message : t("verificationFailed"));
      }
    }
  };

  const resendCode = async () => {
    setError(null);
    setNotice(null);
    try {
      await resend.mutateAsync({ requestId });
      setCode("");
      setVerificationSucceeded(false);
      setNotice(t("resendQueued"));
      setResendSeconds(60);
    } catch (cause) {
      if (cause instanceof RegistrationCooldownError) {
        setError(t("resendCooldown", { seconds: cause.retryAfterSeconds }));
        setResendSeconds(cause.retryAfterSeconds);
      } else if (cause instanceof RegistrationResendRejectedError) {
        setError(t("resendFailed"));
      } else {
        setError(cause instanceof Error ? cause.message : t("resendFailed"));
      }
    }
  };

  const setAccountPassword = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (completionStarted.current) return;
    setError(null);
    if (!isValidRenterActivationPassword(password)) {
      setError(t("passwordRequirements"));
      return;
    }
    if (password !== confirmation) {
      setError(t("passwordMismatch"));
      return;
    }
    completionStarted.current = true;
    try {
      await complete.mutateAsync({
        requestId,
        code,
        password,
        confirmation,
        selectedLandlordPlan: selectedPlan,
      });
      setCode("");
      setPassword("");
      setConfirmation("");
      setStage("complete");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t("completionFailed"));
    } finally {
      completionStarted.current = false;
    }
  };

  return (
    <section className="w-full min-w-0 max-w-lg border border-line bg-white p-6 shadow-sm sm:p-8">
      {stage === "complete" ? (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 flex flex-col items-center text-center"
        >
          <div className="registration-success-circle mb-5 flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="size-9"
            >
              <path
                d="m5 12.5 4.5 4.5L19 7.5"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="registration-success-check"
              />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-ink">
            {t(`stages.${stage}.title`)}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-body">
            {t(`stages.${stage}.description`, { email })}
          </p>
        </div>
      ) : (
        <div className="mb-6 flex items-center justify-center gap-3">
          <div className="flex size-10 items-start justify-center text-brand-blue">
            <MailCheck aria-hidden="true" className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink">
              {t(`stages.${stage}.title`)}
            </h1>
            <p className="mt-1 text-sm text-body">
              {t(`stages.${stage}.description`, { email })}
            </p>
          </div>
        </div>
      )}

      {stage === "verify" && (
        <form onSubmit={verifyEmail} className="space-y-4">
          <p
            role="status"
            className="rounded-lg border border-brand/20 bg-brand-tint/40 p-3 text-xs leading-relaxed text-body"
          >
            {t("deliveryNotice", { email })}
          </p>
          <OtpCodeInput
            value={code}
            onChange={(value) => {
              setCode(value);
              setVerificationSucceeded(false);
            }}
            label={t("codeLabel")}
            verified={verificationSucceeded}
            disabled={isBusy}
          />
          <Button
            type="submit"
            disabled={isBusy}
            className="w-full rounded-sm py-5"
          >
            {verify.isPending ? t("verifying") : t("verify")}
          </Button>
          <button
            type="button"
            disabled={isBusy || resendSeconds > 0}
            onClick={resendCode}
            className="mx-auto flex  items-center gap-2 text-sm  text-brand-deep cursor-pointer underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            {resend.isPending
              ? t("resending")
              : resendSeconds > 0
                ? t("resendWait", { seconds: resendSeconds })
                : t("resend")}
          </button>
          {notice && (
            <p role="status" className="text-sm text-emerald-800">
              {notice}
            </p>
          )}
          <Link
            href="/auth/sign-in"
            className="block text-center text-xs text-body hover:underline"
          >
            {t("signIn")}
          </Link>
        </form>
      )}

      {stage === "password" && (
        <form onSubmit={setAccountPassword} className="space-y-4">
          <button
            type="button"
            className="text-sm text-brand-blue underline"
            onClick={() => {
              setError(null);
              setStage("verify");
            }}
          >
            {t("changeCode")}
          </button>
          <label className="block space-y-1.5 text-sm font-medium text-ink">
            {t("passwordLabel")}
            <Input
              type="password"
              autoComplete="new-password"
              className="rounded-sm py-5"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-ink">
            {t("confirmationLabel")}
            <Input
              type="password"
              autoComplete="new-password"
              className="rounded-sm py-5"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              required
            />
          </label>
          <p className="text-xs text-body">{t("passwordRequirements")}</p>
          <Button
            type="submit"
            disabled={isBusy}
            className="w-full rounded-sm py-5"
          >
            {complete.isPending ? t("completing") : t("complete")}
          </Button>
        </form>
      )}

      {stage === "complete" && (
        <Link
          href="/auth/sign-in"
          className="block text-center text-sm font-semibold text-brand-blue underline"
        >
          {t("signIn")}
        </Link>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}
