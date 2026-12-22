"use client";

import { useTranslations } from "next-intl";
import { AlertTriangle, CheckCircle2, KeyRound, LoaderCircle } from "lucide-react";
import { useRenterInvitationActivation } from "@/hooks/useRenterInvitationActivation";
import { InvitationCompleteCard } from "./InvitationCompleteCard";
import { InvitationLinkNotice } from "./InvitationLinkNotice";
import { RenterEmailLinkConfirmationForm } from "./RenterEmailLinkConfirmationForm";

export function RenterInvitationActivation() {
  const t = useTranslations("auth.invitationActivation");
  const state = useRenterInvitationActivation();
  const context = state.context;
  return (
    <section className="w-full max-w-lg border border-line bg-white p-6 shadow-sm sm:p-8">
      <header className="mb-5 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center border border-line bg-surface text-brand-blue">
          {state.stage === "complete" ? <CheckCircle2 className="size-5 text-emerald-700" />
            : state.stage === "loading" ? <LoaderCircle className="size-5 animate-spin" />
              : <KeyRound className="size-5" />}
        </span>
        <div>
          <h1 className="text-xl font-bold text-ink">{t(`stages.${state.stage}.title`)}</h1>
          <p className="mt-1 text-sm text-body">{t(`stages.${state.stage}.description`)}</p>
        </div>
      </header>
      {context && state.stage === "confirm" && <div className="mb-5 border border-line bg-surface/40 p-3 text-sm">
        <p className="font-semibold text-ink">
          {context.applicant.name.trim()
            ? `${context.applicant.name} · ${context.applicant.email}`
            : context.applicant.email}
        </p>
        <p className="mt-1 text-xs text-body">{t("landlordContext", { landlord: context.landlordName })}</p>
      </div>}
      {(state.stage === "invalid" || state.stage === "resent") && <InvitationLinkNotice mode={state.stage} />}
      {state.stage === "confirm" && context && <RenterEmailLinkConfirmationForm
        identity={state.identity} accountMode={context.accountMode}
        maskedNationalId={context.maskedNationalId} editingNationalId={state.editingNationalId}
        password={state.password}
        confirmation={state.confirmation} consentChecked={state.consentChecked}
        isBusy={state.isBusy} isConfirming={state.isConfirming} resendSeconds={state.resendSeconds}
        onIdentityChange={state.setIdentity} onEditingNationalIdChange={state.setEditingNationalId}
        onPasswordChange={state.setPassword}
        onConfirmationChange={state.setConfirmation} onConsentChange={state.setConsentChecked}
        onSubmit={state.submit} onResend={state.resendLink}
      />}
      {state.stage === "complete" && <InvitationCompleteCard accountMode={context?.accountMode} />}
      {state.error && <div role="alert" className="mt-4 flex gap-2.5 border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
        <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" /><p>{state.error}</p>
      </div>}
    </section>
  );
}
