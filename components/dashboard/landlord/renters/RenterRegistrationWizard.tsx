"use client";

import { Suspense } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Building2 } from "lucide-react";
import { useTranslations } from "next-intl";
import SectionLoading from "@/components/shared/SectionLoading";
import { useLandlordTenancyOnboarding } from "@/hooks/useLandlordTenancyOnboarding";
import { OnboardingAgreementStep } from "./onboarding/OnboardingAgreementStep";
import { OnboardingConfirmStep } from "./onboarding/OnboardingConfirmStep";
import { OnboardingObligationStep } from "./onboarding/OnboardingObligationStep";
import { OnboardingPropertyStep } from "./onboarding/OnboardingPropertyStep";
import { OnboardingRenterStep } from "./onboarding/OnboardingRenterStep";
import { OnboardingStepNav } from "./onboarding/OnboardingStepNav";
import { OnboardingTermsStep } from "./onboarding/OnboardingTermsStep";

function TenancyOnboardingWizardInner() {
  const ob = useLandlordTenancyOnboarding();
  const t = useTranslations("landlord.renters.onboarding");
  const showBanner = Boolean(ob.selectedProperty && (ob.step === "renter" || ob.step === "obligation"));

  return (
    <div className="mx-auto w-full max-w-7xl border border-line bg-white p-5 shadow-2xs sm:p-8 lg:p-10">
      <div className="space-y-8">
        <OnboardingStepNav currentStep={ob.step} onSelectStep={ob.setStep} />
        {showBanner && ob.selectedProperty && (
          <div className="flex items-center gap-2.5 border border-brand/25 bg-brand-tint/40 px-4 py-2.5 text-xs font-medium text-ink">
            <Building2 aria-hidden="true" className="size-4 shrink-0 text-brand-blue" />
            <span className="truncate">
              {ob.selectedUnit?.displayName
                ? t("preselectedTargetWithUnit", { property: ob.selectedProperty.name, unit: ob.selectedUnit.displayName })
                : t("preselectedTarget", { property: ob.selectedProperty.name })}
            </span>
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={ob.step}
            initial={{ opacity: 0, x: ob.direction * 22 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: ob.direction * -22 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {ob.step === "renter" && (
              <OnboardingRenterStep
                pendingRequestId={ob.invitationSession?.requestId ?? null}
                invitationStatus={ob.invitationStatusQuery.data}
                pendingInvitations={ob.pendingInvitations}
                cancellingInvitationId={ob.cancellingInvitationId}
                isCheckingInvitation={ob.invitationStatusQuery.isFetching}
                onRefreshInvitation={() => void ob.invitationStatusQuery.refetch()}
                onDismissInvitation={ob.handleDismissInvitation}
                onCancelInvitation={ob.handleCancelInvitation}
                onInvitationStarted={ob.handleInvitationStarted}
                onSelectRenter={ob.handleSelectRenter}
              />
            )}
            {ob.step === "obligation" && (
              <OnboardingObligationStep
                renter={ob.renterQuery.data}
                isLoading={ob.renterQuery.isLoading}
                isError={ob.renterQuery.isError}
                onRetry={() => void ob.renterQuery.refetch()}
                onBack={() => ob.setStep("renter")}
                onDecline={ob.handleDeclineOnboarding}
                onProceed={() => ob.setStep("property")}
              />
            )}
            {ob.step === "property" && (
              <OnboardingPropertyStep
                selectedProperty={ob.selectedProperty}
                selectedUnit={ob.selectedUnit}
                onSelectProperty={ob.handleSelectProperty}
                onSelectUnit={ob.handleSelectUnit}
                onBack={() => ob.setStep("obligation")}
                onContinue={() => ob.setStep("terms")}
              />
            )}
            {ob.step === "terms" && (
              <OnboardingTermsStep terms={ob.terms} error={ob.termsError} onChange={ob.handleUpdateTerms} onBack={() => ob.setStep("property")} onContinue={ob.handleContinueFromTerms} />
            )}
            {ob.step === "agreement" && ob.onboardingAgreementDraft && (
              <OnboardingAgreementStep agreementDraft={ob.onboardingAgreementDraft} persistedAgreement={ob.persistedAgreement} selectedTemplate={ob.selectedTemplate} isSending={ob.isSendingAgreement} isRefreshing={ob.isRefreshingAgreement} isResending={ob.isResendingAgreement} actionError={ob.submitError} onSelectTemplate={ob.handleSelectTemplate} onBack={() => ob.setStep("terms")} onConfirmAndSend={ob.handleConfirmAndSendAgreement} onRefreshAgreement={ob.handleRefreshAgreement} onResendInvitation={ob.handleResendAgreementInvitation} onContinueToConfirm={ob.handleContinueToConfirm} />
            )}
            {ob.step === "confirm" && ob.renterQuery.data && ob.selectedProperty && (
              <OnboardingConfirmStep renter={ob.renterQuery.data} property={ob.selectedProperty} unit={ob.selectedUnit} terms={ob.terms} agreementLanguage={ob.agreementLanguage} isAgreementReady={ob.isAgreementReady} isCheckingAgreement={ob.isRefreshingAgreement} submitError={ob.submitError} isSubmitting={ob.isSubmitting} onBack={() => ob.setStep("agreement")} onSubmit={() => void ob.handleSubmitTenancy()} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function RenterRegistrationWizard() {
  return <Suspense fallback={<SectionLoading />}><TenancyOnboardingWizardInner /></Suspense>;
}
