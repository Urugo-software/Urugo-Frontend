"use client";

import { useTranslations } from "next-intl";
import { AlertTriangle, CheckCircle2, KeyRound, LoaderCircle } from "lucide-react";
import { useRenterInvitationActivation } from "@/hooks/useRenterInvitationActivation";
import { InvitationAuthPrompt } from "./InvitationAuthPrompt";
import { InvitationCompleteCard } from "./InvitationCompleteCard";
import { InvitationLinkNotice } from "./InvitationLinkNotice";
import { InvitationPasswordForm } from "./InvitationPasswordForm";
import { InvitationStepIndicator } from "./InvitationStepIndicator";
import { InvitationVerifyForm } from "./InvitationVerifyForm";

export function RenterInvitationActivation() {
  const t = useTranslations("auth.invitationActivation");
  const state = useRenterInvitationActivation();

  return (
    <section className="w-full max-w-lg border border-line bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center border border-line bg-surface text-brand-blue">
          {state.stage === "complete" ? (
            <CheckCircle2 aria-hidden="true" className="size-5 text-emerald-700" />
          ) : state.stage === "loading" ? (
            <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
          ) : (
            <KeyRound aria-hidden="true" className="size-5" />
          )}
        </div>
        <div>
          <h1 className="text-xl font-bold text-ink">{t(`stages.${state.stage}.title`)}</h1>
          <p className="mt-1 text-sm text-body">{t(`stages.${state.stage}.description`)}</p>
        </div>
      </div>

      <InvitationStepIndicator stage={state.stage} accountMode={state.accountMode} />

      {(state.stage === "invalid" || state.stage === "resent") && (
        <InvitationLinkNotice mode={state.stage} />
      )}
      {(state.stage === "authRequired" || state.stage === "wrongAccount") && (
        <InvitationAuthPrompt
          mode={state.stage}
          isBusy={state.isBusy}
          onSignIn={state.signInToContinue}
          onSwitchAccount={() => void state.switchAccount()}
          onCancel={state.cancelInvitation}
        />
      )}
      {state.stage === "verify" && (
        <InvitationVerifyForm
          code={state.code}
          isBusy={state.isBusy}
          isVerifying={state.isVerifying}
          isResending={state.isResending}
          resendSeconds={state.resendSeconds}
          requireExplicitConsent={state.accountMode === "EXISTING_ACCOUNT"}
          consentChecked={state.consentChecked}
          onConsentChange={state.setConsentChecked}
          onCodeChange={state.setCode}
          onSubmit={state.verifyCode}
          onResend={state.resendCode}
        />
      )}
      {state.stage === "password" && (
        <InvitationPasswordForm
          password={state.password}
          confirmation={state.confirmation}
          isBusy={state.isBusy}
          isActivating={state.isActivating}
          onPasswordChange={state.setPassword}
          onConfirmationChange={state.setConfirmation}
          onSubmit={state.establishPassword}
        />
      )}
      {state.stage === "complete" && <InvitationCompleteCard accountMode={state.accountMode} />}

      {state.error && (
        <div role="alert" className="mt-4 flex items-start gap-2.5 border border-rose-200 bg-rose-50 p-3 text-xs leading-relaxed text-rose-900">
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p>{state.error}</p>
        </div>
      )}
    </section>
  );
}
