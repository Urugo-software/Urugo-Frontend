"use client";

import { Suspense } from "react";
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

  return (
    <div className="border border-line bg-white p-5 shadow-2xs sm:p-8 md:p-10">
      <div className="max-w-3xl space-y-6">
        <OnboardingStepNav currentStep={ob.step} />

        {ob.step === "renter" && (
          <OnboardingRenterStep
            pendingRequestId={ob.invitationSession?.requestId ?? null}
            invitationStatus={ob.invitationStatusQuery.data}
            isCheckingInvitation={ob.invitationStatusQuery.isFetching}
            onRefreshInvitation={() => void ob.invitationStatusQuery.refetch()}
            onDismissInvitation={ob.handleDismissInvitation}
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
          <OnboardingTermsStep
            terms={ob.terms}
            error={ob.termsError}
            onChange={ob.handleUpdateTerms}
            onBack={() => ob.setStep("property")}
            onContinue={ob.handleContinueFromTerms}
          />
        )}

        {ob.step === "agreement" && ob.agreementPreview && (
          <OnboardingAgreementStep
            language={ob.agreementLanguage}
            articles={ob.agreementPreview.articles}
            hasSecurityDepositClause={ob.agreementPreview.hasSecurityDepositClause}
            isOpenEnded={ob.agreementPreview.isOpenEnded}
            onChangeLanguage={ob.handleChangeLanguage}
            onEditArticle={ob.handleEditArticle}
            onBack={() => ob.setStep("terms")}
            onContinue={() => ob.setStep("confirm")}
          />
        )}

        {ob.step === "confirm" && ob.renterQuery.data && ob.selectedProperty && (
          <OnboardingConfirmStep
            renter={ob.renterQuery.data}
            property={ob.selectedProperty}
            unit={ob.selectedUnit}
            terms={ob.terms}
            agreementLanguage={ob.agreementLanguage}
            submitError={ob.submitError}
            isSubmitting={ob.isSubmitting}
            onBack={() => ob.setStep("agreement")}
            onSubmit={() => void ob.handleSubmitTenancy()}
          />
        )}
      </div>
    </div>
  );
}

export function RenterRegistrationWizard() {
  return (
    <Suspense fallback={<SectionLoading message="..." />}>
      <TenancyOnboardingWizardInner />
    </Suspense>
  );
}
