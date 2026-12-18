import { AnimatePresence, motion } from "framer-motion";
import { MailCheck, Search, UserPlus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { PendingLandlordInvitationDto, RegistrationRequestStatusResponse } from "@/api/registration.api";
import { useRenterRegistrationStep, type OnboardingRenterMethod } from "@/hooks/useRenterRegistrationStep";
import { RenterInvitationFeedback } from "../invitation/RenterInvitationFeedback";
import { ExistingRenterSearchPanel } from "./ExistingRenterSearchPanel";
import { InvitationResumeBanner } from "./InvitationResumeBanner";
import { PendingInvitationsList } from "./PendingInvitationsList";
import { RenterRegistrationForm } from "./RenterRegistrationForm";

interface OnboardingRenterStepProps {
  pendingRequestId: string | null;
  invitationStatus?: RegistrationRequestStatusResponse["data"];
  pendingInvitations: PendingLandlordInvitationDto[];
  cancellingInvitationId: string | null;
  isCheckingInvitation: boolean;
  onRefreshInvitation: () => void;
  onDismissInvitation: () => void;
  onCancelInvitation: (requestId: string) => Promise<boolean>;
  onInvitationStarted: (requestId: string) => void;
  onSelectRenter: (renterId: string) => void;
}

const METHODS: Array<{ id: OnboardingRenterMethod; icon: typeof MailCheck; key: string }> = [
  { id: "invitation", icon: MailCheck, key: "invitation" },
  { id: "manual", icon: UserPlus, key: "manual" },
  { id: "existing", icon: Search, key: "existing" },
];

export function OnboardingRenterStep(props: OnboardingRenterStepProps) {
  const tOnb = useTranslations("landlord.renters.onboarding.renterStep");
  const state = useRenterRegistrationStep(props.onInvitationStarted);
  const isManual = state.method === "manual";
  const activeInvitationMatchesResult =
    (state.result?.method === "invitation" || state.result?.method === "existing" ||
      (state.result?.method === "manual" &&
        state.result.data.associationStatus === "PENDING_CONSENT")) &&
    state.result.data.requestId === props.pendingRequestId;

  async function handleCancelAndReset(requestId: string) {
    const ok = await props.onCancelInvitation(requestId);
    if (ok) {
      state.clearIdempotencyKey();
      if (state.result?.data.requestId === requestId) state.handleReset();
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">{tOnb("title")}</h1>
        <p className="text-sm text-body">{tOnb("subtitle")}</p>
      </div>

      {props.pendingRequestId && !activeInvitationMatchesResult && (
        <InvitationResumeBanner
          requestId={props.pendingRequestId}
          statusData={props.invitationStatus}
          isFetching={props.isCheckingInvitation}
          isCancelling={props.cancellingInvitationId === props.pendingRequestId}
          onRefresh={props.onRefreshInvitation}
          onResume={props.onSelectRenter}
          onCancel={(id) => void handleCancelAndReset(id)}
          onDismiss={props.onDismissInvitation}
        />
      )}

      {!state.result && (
        <>
          <PendingInvitationsList invitations={props.pendingInvitations} cancellingId={props.cancellingInvitationId} onCancel={(id) => void handleCancelAndReset(id)} />
          <div role="group" aria-label={tOnb("methodsGroup")} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {METHODS.map(({ id, icon: Icon, key }) => {
              const active = state.method === id;
              return (
                <motion.button key={id} type="button" whileTap={{ scale: 0.99 }} disabled={state.isSubmitting} aria-pressed={active} onClick={() => state.handleMethodChange(id)} className={`flex cursor-pointer items-start gap-3.5 border p-4 text-left transition-colors ${active ? "border-ink bg-surface/60 text-ink" : "border-line bg-white text-body hover:border-ink/40 hover:bg-surface/30"}`}>
                  <div className={`shrink-0 p-2.5 transition-colors ${active ? "bg-ink text-white" : "bg-surface text-ink"}`}><Icon aria-hidden="true" className="size-4" /></div>
                  <div className="space-y-1">
                    <strong className="block text-xs font-bold uppercase tracking-wider text-ink">{tOnb(`methods.${key}Title`)}</strong>
                    <span className="block text-xs leading-relaxed text-faint">{tOnb(`methods.${key}Desc`)}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={state.method} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }} className="space-y-6">
          {state.method === "existing" ? (
            <ExistingRenterSearchPanel onSelectRenter={props.onSelectRenter} />
          ) : (
            <>
              <RenterInvitationFeedback result={state.result} liveStatus={activeInvitationMatchesResult ? props.invitationStatus : undefined} error={state.submissionError} onReset={state.handleReset} onContinueToTenancy={props.onSelectRenter} onCancelInvitation={(id) => void handleCancelAndReset(id)} isCancelling={Boolean(props.cancellingInvitationId)} />
              {!state.result && (
                <RenterRegistrationForm state={state} isManual={isManual} />
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
