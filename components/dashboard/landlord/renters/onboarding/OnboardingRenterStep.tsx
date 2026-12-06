import Link from "next/link";
import { Info, MailCheck, Search, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RegistrationRequestStatusResponse } from "@/api/registration.api";
import { Button } from "@/components/ui/button";
import { useRenterRegistrationStep, type OnboardingRenterMethod } from "@/hooks/useRenterRegistrationStep";
import { RenterInvitationFeedback } from "../invitation/RenterInvitationFeedback";
import { RenterInvitationFormFields } from "../invitation/RenterInvitationFormFields";
import { ExistingRenterSearchPanel } from "./ExistingRenterSearchPanel";
import { InvitationResumeBanner } from "./InvitationResumeBanner";

interface OnboardingRenterStepProps {
  pendingRequestId: string | null;
  invitationStatus?: RegistrationRequestStatusResponse["data"];
  isCheckingInvitation: boolean;
  onRefreshInvitation: () => void;
  onDismissInvitation: () => void;
  onInvitationStarted: (requestId: string) => void;
  onSelectRenter: (renterId: string) => void;
}

const METHODS: Array<{ id: OnboardingRenterMethod; icon: typeof MailCheck; key: string }> = [
  { id: "invitation", icon: MailCheck, key: "invitation" },
  { id: "manual", icon: UserPlus, key: "manual" },
  { id: "existing", icon: Search, key: "existing" },
];

export function OnboardingRenterStep(props: OnboardingRenterStepProps) {
  const t = useTranslations("landlord.renters.invitation");
  const tOnb = useTranslations("landlord.renters.onboarding.renterStep");
  const state = useRenterRegistrationStep(props.onInvitationStarted);
  const isManual = state.method === "manual";
  const SubmitIcon = isManual ? UserPlus : MailCheck;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{tOnb("title")}</h1>
        <p className="text-sm text-body">{tOnb("subtitle")}</p>
      </div>

      {props.pendingRequestId && (
        <InvitationResumeBanner
          requestId={props.pendingRequestId}
          statusData={props.invitationStatus}
          isFetching={props.isCheckingInvitation}
          onRefresh={props.onRefreshInvitation}
          onResume={props.onSelectRenter}
          onDismiss={props.onDismissInvitation}
        />
      )}

      <div role="group" aria-label={tOnb("methodsGroup")} className="grid grid-cols-1 gap-3 border-b border-line pb-6 sm:grid-cols-3">
        {METHODS.map(({ id, icon: Icon, key }) => (
          <button
            key={id}
            type="button"
            disabled={state.isSubmitting}
            aria-pressed={state.method === id}
            onClick={() => state.handleMethodChange(id)}
            className={`flex items-start gap-3 border p-4 text-left transition-colors ${
              state.method === id ? "border-ink bg-surface/50 text-ink" : "border-line bg-white text-body hover:bg-surface/30"
            }`}
          >
            <div className="shrink-0 bg-ink p-2 text-white"><Icon aria-hidden="true" className="size-4" /></div>
            <div className="space-y-0.5">
              <strong className="block text-xs font-bold uppercase tracking-wider text-ink">{tOnb(`methods.${key}Title`)}</strong>
              <span className="block text-xs leading-relaxed text-faint">{tOnb(`methods.${key}Desc`)}</span>
            </div>
          </button>
        ))}
      </div>

      {state.method === "existing" ? (
        <ExistingRenterSearchPanel onSelectRenter={props.onSelectRenter} />
      ) : (
        <>
          <div className="flex items-start gap-2.5 border border-line bg-surface/40 p-3.5 text-xs leading-relaxed text-body">
            <Info className="mt-0.5 size-4 shrink-0 text-faint" />
            <p>{isManual ? t("manual.scopeNote") : t("scopeNote")}</p>
          </div>
          <RenterInvitationFeedback
            result={state.result}
            error={state.submissionError}
            onReset={state.handleReset}
            onContinueToTenancy={props.onSelectRenter}
          />
          {!state.result && (
            <form onSubmit={(e) => void state.form.handleSubmit(state.onSubmit)(e)} noValidate className="space-y-6">
              <RenterInvitationFormFields register={state.form.register} errors={state.form.formState.errors} disabled={state.isSubmitting} />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                <Link href="/landlord/renters" className="text-xs font-semibold text-faint hover:text-ink">{t("cancel")}</Link>
                <Button type="submit" disabled={state.isSubmitting} className="h-10 cursor-pointer gap-2 rounded-none bg-ink px-5 text-xs font-semibold text-white hover:bg-black">
                  <SubmitIcon aria-hidden="true" className="size-4" />
                  <span>{state.isSubmitting ? t(isManual ? "manual.submitting" : "submitting") : t(isManual ? "manual.submit" : "submit")}</span>
                </Button>
              </div>
            </form>
          )}
        </>
      )}
    </div>
  );
}
