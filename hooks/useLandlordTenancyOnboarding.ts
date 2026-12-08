"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import toast from "react-hot-toast";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import {
  cancelRegistrationRequest,
  getRegistrationRequestStatusRequest,
  listPendingLandlordRenterInvitationsRequest,
} from "@/api/registration.api";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { useCreateLandlordLease } from "@/hooks/query/landlord-leases.hooks";
import { useLandlordRenter } from "@/hooks/query/landlord-renters.hooks";
import { landlordRenterKeys } from "@/services/landlord-renters.service";
import type { Agreement, AgreementLanguage, SavedAgreementTemplate } from "@/types/agreement.types";
import { extractApiErrorMessage, extractApiErrorStatus } from "@/utils/rental-debt";
import {
  buildLeaseCreatePayload,
  buildLeasePayloadSignature,
  buildOnboardingAgreementDraft,
  loadPersistedInvitationSession,
  savePersistedInvitationSession,
  type OnboardingPropertyItem,
  type OnboardingStepId,
  type OnboardingTermsDraft,
  type PersistedInvitationSession,
} from "@/utils/tenancy-onboarding";

const INITIAL_TERMS: OnboardingTermsDraft = {
  monthlyRent: "",
  securityDeposit: "",
  paymentFrequency: "MONTHLY",
  paymentDueDay: "1",
  startDate: new Date().toISOString().slice(0, 10),
  durationMonths: "",
  includesWater: false,
  includesElectricity: false,
  notes: "",
};

const STEP_ORDER: OnboardingStepId[] = ["renter", "obligation", "property", "terms", "agreement", "confirm"];

export function useLandlordTenancyOnboarding() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useTranslations("landlord.renters.onboarding");
  const authQuery = useAuthSession();
  const createLease = useCreateLandlordLease();

  const initialRenterId = searchParams.get("renterId")?.trim() || null;
  const [step, setStepState] = useState<OnboardingStepId>(initialRenterId ? "obligation" : "renter");
  const [direction, setDirection] = useState<1 | -1>(1);
  const setStep = useCallback((next: OnboardingStepId) => {
    setStepState((prev) => {
      setDirection(STEP_ORDER.indexOf(next) >= STEP_ORDER.indexOf(prev) ? 1 : -1);
      return next;
    });
  }, []);

  const [selectedRenterId, setSelectedRenterId] = useState<string | null>(initialRenterId);
  const [invitationSession, setInvitationSession] = useState<PersistedInvitationSession | null>(() => loadPersistedInvitationSession());
  const [selectedProperty, setSelectedProperty] = useState<OnboardingPropertyItem | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<PropertyUnitDto | null>(null);
  const [terms, setTerms] = useState<OnboardingTermsDraft>(INITIAL_TERMS);
  const [agreementLanguage, setAgreementLanguage] = useState<AgreementLanguage>(locale === "rw" ? "rw" : "en");
  const [selectedTemplate, setSelectedTemplate] = useState<SavedAgreementTemplate | null>(null);
  const [finalizedAgreement, setFinalizedAgreement] = useState<Agreement | null>(null);
  const [sendAgreementForReview, setSendAgreementForReview] = useState(false);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [cancellingInvitationId, setCancellingInvitationId] = useState<string | null>(null);

  const idempotencyRef = useRef<{ signature: string; key: string } | null>(null);
  const renterQuery = useLandlordRenter(selectedRenterId ?? "");

  const invitationStatusQuery = useQuery({
    queryKey: ["landlord-onboarding-invitation", invitationSession?.requestId],
    queryFn: async () => (await getRegistrationRequestStatusRequest(invitationSession!.requestId)).data.data,
    enabled: Boolean(invitationSession?.requestId) && step === "renter",
    refetchInterval: (query) => {
      const s = query.state.data?.status;
      return s === "PENDING_EMAIL_VERIFICATION" || s === "PENDING_PASSWORD_SETUP" || s === "PENDING_CONSENT" ? 15_000 : false;
    },
  });

  const pendingInvitationsQuery = useQuery({
    queryKey: ["landlord-pending-invitations"],
    queryFn: async () => (await listPendingLandlordRenterInvitationsRequest()).data.data.invitations,
    enabled: step === "renter",
    staleTime: 15_000,
  });

  const handleSelectRenter = useCallback((renterId: string) => {
    setSelectedRenterId(renterId);
    setSubmitError(null);
    setStep("obligation");
  }, [setStep]);

  const handleInvitationStarted = useCallback((requestId: string) => {
    const next = { requestId, createdAt: new Date().toISOString() };
    savePersistedInvitationSession(next);
    setInvitationSession(next);
    void queryClient.invalidateQueries({ queryKey: ["landlord-pending-invitations"] });
  }, [queryClient]);

  const handleCancelInvitation = useCallback(async (requestId: string) => {
    setCancellingInvitationId(requestId);
    try {
      await cancelRegistrationRequest(requestId);
      if (invitationSession?.requestId === requestId) {
        savePersistedInvitationSession(null);
        setInvitationSession(null);
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["landlord-pending-invitations"] }),
        queryClient.invalidateQueries({ queryKey: landlordRenterKeys.all }),
      ]);
      toast.success(t("pendingList.toastCancelled"));
      return true;
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t("pendingList.cancelFailed")));
      return false;
    } finally {
      setCancellingInvitationId(null);
    }
  }, [invitationSession, queryClient, t]);

  const handleDismissInvitation = useCallback(() => {
    savePersistedInvitationSession(null);
    setInvitationSession(null);
  }, []);

  const handleDeclineOnboarding = useCallback(() => {
    savePersistedInvitationSession(null);
    setInvitationSession(null);
    setSelectedRenterId(null);
    setSelectedProperty(null);
    setSelectedUnit(null);
    setTerms(INITIAL_TERMS);
    setSelectedTemplate(null);
    setFinalizedAgreement(null);
    setSubmitError(null);
    router.push("/landlord/renters");
  }, [router]);

  const handleSelectProperty = useCallback((property: OnboardingPropertyItem | null) => {
    setSelectedProperty(property);
    setSelectedUnit(null);
    setFinalizedAgreement(null);
    if (property && property.mode !== "MULTI_UNIT") {
      setTerms((prev) => ({
        ...prev,
        monthlyRent: property.expectedMonthlyRentRwf ? String(property.expectedMonthlyRentRwf) : prev.monthlyRent,
        securityDeposit: property.securityDepositRwf !== undefined ? String(property.securityDepositRwf) : prev.securityDeposit,
      }));
    }
  }, []);

  const handleSelectUnit = useCallback((unit: PropertyUnitDto | null) => {
    setSelectedUnit(unit);
    setFinalizedAgreement(null);
    if (unit) {
      setTerms((prev) => ({
        ...prev,
        monthlyRent: unit.monthlyRent ? String(unit.monthlyRent) : prev.monthlyRent,
        securityDeposit: unit.securityDeposit !== null && unit.securityDeposit !== undefined ? String(unit.securityDeposit) : prev.securityDeposit,
      }));
    }
  }, []);

  const handleUpdateTerms = useCallback((patch: Partial<OnboardingTermsDraft>) => {
    setTermsError(null);
    setSubmitError(null);
    setFinalizedAgreement(null);
    setTerms((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleContinueFromTerms = useCallback(() => {
    if (!selectedRenterId || !selectedProperty) return;
    const built = buildLeaseCreatePayload({ renterId: selectedRenterId, property: selectedProperty, unit: selectedUnit, terms });
    if (!built.valid) {
      setTermsError(t(`terms.errors.${built.code}`));
      return;
    }
    setTermsError(null);
    setStep("agreement");
  }, [selectedProperty, selectedRenterId, selectedUnit, setStep, t, terms]);

  const onboardingAgreementDraft = useMemo(() => {
    if (!renterQuery.data || !selectedProperty) return null;
    if (finalizedAgreement) return finalizedAgreement;
    return buildOnboardingAgreementDraft({
      landlordName: authQuery.data?.name ?? "",
      renter: renterQuery.data,
      property: selectedProperty,
      unit: selectedUnit,
      terms,
      language: selectedTemplate?.language ?? agreementLanguage,
      seedArticles: selectedTemplate?.articles,
    });
  }, [agreementLanguage, authQuery.data?.name, finalizedAgreement, renterQuery.data, selectedProperty, selectedTemplate, selectedUnit, terms]);

  const handleSelectTemplate = useCallback((template: SavedAgreementTemplate | null) => {
    setSelectedTemplate(template);
    setFinalizedAgreement(null);
    if (template) setAgreementLanguage(template.language);
  }, []);

  const handleAgreementNextStep = useCallback((agreement: Agreement) => {
    setFinalizedAgreement(agreement);
    setAgreementLanguage(agreement.language);
    setStep("confirm");
  }, [setStep]);

  const handleSendAgreementForReview = useCallback((agreement: Agreement) => {
    setFinalizedAgreement(agreement);
    setAgreementLanguage(agreement.language);
    setSendAgreementForReview(true);
    toast.success(t("agreementStep.reviewPreparedToast"));
    setStep("confirm");
  }, [setStep, t]);

  const handleSubmitTenancy = useCallback(async () => {
    if (!selectedRenterId || !selectedProperty || createLease.isPending) return;
    setSubmitError(null);
    const built = buildLeaseCreatePayload({ renterId: selectedRenterId, property: selectedProperty, unit: selectedUnit, terms });
    if (!built.valid) {
      setSubmitError(t(`terms.errors.${built.code}`));
      return;
    }
    const agreementSnapshot = finalizedAgreement ?? onboardingAgreementDraft;
    const fullPayload = {
      ...built.payload,
      ...(agreementSnapshot
        ? {
            agreement: {
              templateId: selectedTemplate?.id ?? null,
              language: agreementSnapshot.language,
              articles: agreementSnapshot.articles,
              sendForReview: sendAgreementForReview,
            },
          }
        : {}),
    };
    const signature = buildLeasePayloadSignature(fullPayload);
    const idempotencyKey = idempotencyRef.current?.signature === signature ? idempotencyRef.current.key : crypto.randomUUID();
    idempotencyRef.current = { signature, key: idempotencyKey };

    try {
      const result = await createLease.mutateAsync({ payload: fullPayload, idempotencyKey });
      savePersistedInvitationSession(null);
      setInvitationSession(null);
      idempotencyRef.current = null;
      toast.success(result.replayed ? t("confirm.toastReplayed") : t("confirm.toastCreated"));
      router.push(`/landlord/renters/${encodeURIComponent(selectedRenterId)}`);
    } catch (error) {
      const status = extractApiErrorStatus(error);
      if (status === 409) idempotencyRef.current = null;
      if (status === 403) setSubmitError(extractApiErrorMessage(error, t("confirm.errors.restricted")));
      else if (status === 409) setSubmitError(extractApiErrorMessage(error, t("confirm.errors.conflict")));
      else setSubmitError(extractApiErrorMessage(error, t("confirm.errors.generic")));
    }
  }, [createLease, finalizedAgreement, onboardingAgreementDraft, router, selectedProperty, selectedRenterId, selectedTemplate?.id, selectedUnit, sendAgreementForReview, t, terms]);

  return {
    step,
    direction,
    setStep,
    selectedRenterId,
    renterQuery,
    invitationSession,
    invitationStatusQuery,
    pendingInvitations: pendingInvitationsQuery.data ?? [],
    cancellingInvitationId,
    selectedProperty,
    selectedUnit,
    terms,
    termsError,
    agreementLanguage,
    selectedTemplate,
    onboardingAgreementDraft,
    submitError,
    isSubmitting: createLease.isPending,
    handleSelectRenter,
    handleInvitationStarted,
    handleCancelInvitation,
    handleDismissInvitation,
    handleDeclineOnboarding,
    handleSelectProperty,
    handleSelectUnit,
    handleUpdateTerms,
    handleContinueFromTerms,
    handleSelectTemplate,
    handleAgreementNextStep,
    handleSendAgreementForReview,
    handleSubmitTenancy,
  };
}
