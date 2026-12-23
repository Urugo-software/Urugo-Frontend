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
import {
  useLandlordPropertyCollection,
  useLandlordPropertyUnits,
} from "@/hooks/query/landlord-properties.hooks";
import { useLandlordRenter } from "@/hooks/query/landlord-renters.hooks";
import { landlordRenterKeys } from "@/services/landlord-renters.service";
import type { Agreement, AgreementLanguage, SavedAgreementTemplate } from "@/types/agreement.types";
import { extractApiErrorMessage, extractApiErrorStatus } from "@/utils/rental-debt";
import {
  confirmAndSendLandlordLeaseAgreement,
  getLandlordLeaseAgreement,
  resendLandlordAgreementInvitation,
} from "@/lib/api/lease-agreements.api";
import { updateLandlordLeaseStatus } from "@/lib/api/landlord-leases.api";
import {
  buildLeaseCreatePayload,
  buildLeasePayloadSignature,
  buildOnboardingAgreementDraft,
  isAgreementConfirmedByBoth,
  isPropertyEligibleForOnboarding,
  isUnitEligibleForOnboarding,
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
  firstPaymentDate: "",
  chargeMoveInPeriod: "",
  moveInPeriodAmount: "",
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
  const initialPropertyId = searchParams.get("propertyId")?.trim() || null;
  const initialUnitId = searchParams.get("unitId")?.trim() || null;
  const resumeRequestId = searchParams.get("requestId")?.trim() || null;
  const [step, setStepState] = useState<OnboardingStepId>(initialRenterId ? "obligation" : "renter");
  const [direction, setDirection] = useState<1 | -1>(1);
  const setStep = useCallback((next: OnboardingStepId) => {
    setStepState((prev) => {
      setDirection(STEP_ORDER.indexOf(next) >= STEP_ORDER.indexOf(prev) ? 1 : -1);
      return next;
    });
  }, []);

  const [selectedRenterId, setSelectedRenterId] = useState<string | null>(initialRenterId);
  const [invitationSession, setInvitationSession] = useState<PersistedInvitationSession | null>(() =>
    resumeRequestId
      ? { requestId: resumeRequestId, createdAt: new Date().toISOString() }
      : loadPersistedInvitationSession(),
  );
  const [propertyOverride, setPropertyOverride] = useState<OnboardingPropertyItem | null | undefined>(undefined);
  const [unitOverride, setUnitOverride] = useState<PropertyUnitDto | null | undefined>(undefined);
  const [termsOverrides, setTermsOverrides] = useState<Partial<OnboardingTermsDraft>>({});
  const [agreementLanguage, setAgreementLanguage] = useState<AgreementLanguage>(locale === "rw" ? "rw" : "en");
  const [selectedTemplate, setSelectedTemplate] = useState<SavedAgreementTemplate | null>(null);
  const [finalizedAgreement, setFinalizedAgreement] = useState<Agreement | null>(null);
  const [persistedLeaseId, setPersistedLeaseId] = useState<string | null>(null);
  const [persistedAgreementId, setPersistedAgreementId] = useState<string | null>(null);
  const [isSendingAgreement, setIsSendingAgreement] = useState(false);
  const [isResendingAgreement, setIsResendingAgreement] = useState(false);
  const [isActivatingLease, setIsActivatingLease] = useState(false);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [cancellingInvitationId, setCancellingInvitationId] = useState<string | null>(null);

  const idempotencyRef = useRef<{ signature: string; key: string } | null>(null);
  const renterQuery = useLandlordRenter(selectedRenterId ?? "");
  const preselectPropertiesQuery = useLandlordPropertyCollection(Boolean(initialPropertyId));

  const preselectedProperty = useMemo(() => {
    if (!initialPropertyId) return null;
    const found = (preselectPropertiesQuery.data ?? []).find((p) => p.id === initialPropertyId);
    return found && isPropertyEligibleForOnboarding(found) ? found : null;
  }, [initialPropertyId, preselectPropertiesQuery.data]);

  const selectedProperty = propertyOverride === undefined ? preselectedProperty : propertyOverride;
  const shouldFetchPreselectedUnits = Boolean(
    initialUnitId &&
      selectedProperty &&
      selectedProperty.id === initialPropertyId &&
      selectedProperty.mode === "MULTI_UNIT",
  );
  const preselectUnitsQuery = useLandlordPropertyUnits(
    selectedProperty?.id ?? "",
    shouldFetchPreselectedUnits,
  );

  const preselectedUnit = useMemo(() => {
    if (!shouldFetchPreselectedUnits || !initialUnitId) return null;
    const found = (preselectUnitsQuery.data ?? []).find((u) => u.id === initialUnitId);
    return found && isUnitEligibleForOnboarding(found) ? found : null;
  }, [initialUnitId, preselectUnitsQuery.data, shouldFetchPreselectedUnits]);

  const selectedUnit = unitOverride === undefined ? preselectedUnit : unitOverride;

  const terms = useMemo<OnboardingTermsDraft>(() => {
    const defaultRent =
      selectedProperty?.mode === "MULTI_UNIT"
        ? selectedUnit?.monthlyRent
          ? String(selectedUnit.monthlyRent)
          : ""
        : selectedProperty?.expectedMonthlyRentRwf
          ? String(selectedProperty.expectedMonthlyRentRwf)
          : "";
    const defaultDeposit =
      selectedProperty?.mode === "MULTI_UNIT"
        ? selectedUnit?.securityDeposit !== null && selectedUnit?.securityDeposit !== undefined
          ? String(selectedUnit.securityDeposit)
          : ""
        : selectedProperty?.securityDepositRwf !== undefined
          ? String(selectedProperty.securityDepositRwf)
          : "";
    return {
      ...INITIAL_TERMS,
      monthlyRent: defaultRent,
      securityDeposit: defaultDeposit,
      ...termsOverrides,
    };
  }, [selectedProperty, selectedUnit, termsOverrides]);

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
    enabled: step === "renter" || Boolean(resumeRequestId),
    staleTime: 15_000,
  });

  const resumedPendingItem = useMemo(() => {
    const reqId = invitationSession?.requestId;
    if (!reqId) return null;
    return (pendingInvitationsQuery.data ?? []).find((item) => item.requestId === reqId) ?? null;
  }, [invitationSession?.requestId, pendingInvitationsQuery.data]);

  const activeAgreementId = persistedAgreementId ?? resumedPendingItem?.agreementId ?? null;

  const persistedAgreementQuery = useQuery({
    queryKey: ["landlord-lease-agreement", activeAgreementId],
    queryFn: () => getLandlordLeaseAgreement(activeAgreementId!),
    enabled: Boolean(activeAgreementId),
    refetchInterval: (query) => (query.state.data?.status === "SENT_FOR_REVIEW" ? 15_000 : false),
  });

  const persistedAgreement = persistedAgreementQuery.data ?? null;
  const activeLeaseId = persistedLeaseId ?? persistedAgreement?.leaseId ?? null;
  const isAgreementReady = isAgreementConfirmedByBoth(persistedAgreement);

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
    setPropertyOverride(null);
    setUnitOverride(null);
    setTermsOverrides({});
    setSelectedTemplate(null);
    setFinalizedAgreement(null);
    setSubmitError(null);
    router.push("/landlord/renters");
  }, [router]);

  const handleSelectProperty = useCallback((property: OnboardingPropertyItem | null) => {
    setPropertyOverride(property);
    setUnitOverride(null);
    setFinalizedAgreement(null);
    setTermsOverrides((prev) => {
      const next = { ...prev };
      delete next.monthlyRent;
      delete next.securityDeposit;
      return next;
    });
  }, []);

  const handleSelectUnit = useCallback((unit: PropertyUnitDto | null) => {
    setUnitOverride(unit);
    setFinalizedAgreement(null);
    setTermsOverrides((prev) => {
      const next = { ...prev };
      delete next.monthlyRent;
      delete next.securityDeposit;
      return next;
    });
  }, []);

  const handleUpdateTerms = useCallback((patch: Partial<OnboardingTermsDraft>) => {
    setTermsError(null);
    setSubmitError(null);
    setFinalizedAgreement(null);
    setTermsOverrides((prev) => {
      const next = { ...prev, ...patch };
      if (patch.chargeMoveInPeriod === "no") {
        next.moveInPeriodAmount = "";
      }
      const nextStart = next.startDate ?? INITIAL_TERMS.startDate;
      const nextFirst = next.firstPaymentDate ?? "";
      if (!nextFirst || nextFirst <= nextStart) {
        next.chargeMoveInPeriod = "";
        next.moveInPeriodAmount = "";
      }
      return next;
    });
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

  const handleConfirmAndSendAgreement = useCallback(async (agreement: Agreement) => {
    if (!selectedRenterId || !selectedProperty || isSendingAgreement) return;
    setSubmitError(null);
    setIsSendingAgreement(true);
    let createdAgreementId: string | null = activeAgreementId;
    try {
      let targetAgreementId = activeAgreementId;
      let targetLeaseId = activeLeaseId;
      if (!targetAgreementId || !targetLeaseId) {
        const built = buildLeaseCreatePayload({ renterId: selectedRenterId, property: selectedProperty, unit: selectedUnit, terms });
        if (!built.valid) {
          setSubmitError(t(`terms.errors.${built.code}`));
          return;
        }
        const fullPayload = {
          ...built.payload,
          ...(invitationSession?.requestId ? { registrationRequestId: invitationSession.requestId } : {}),
          agreement: {
            templateId: selectedTemplate?.id ?? null,
            language: agreement.language,
            articles: agreement.articles,
            sendForReview: true,
          },
        };
        const signature = buildLeasePayloadSignature(fullPayload);
        const idempotencyKey = idempotencyRef.current?.signature === signature ? idempotencyRef.current.key : crypto.randomUUID();
        idempotencyRef.current = { signature, key: idempotencyKey };
        const result = await createLease.mutateAsync({ payload: fullPayload, idempotencyKey });
        targetLeaseId = result.lease.id;
        targetAgreementId = result.lease.agreement?.id ?? null;
        createdAgreementId = targetAgreementId;
        if (!targetAgreementId) {
          setSubmitError(t("confirm.errors.generic"));
          return;
        }
        setPersistedLeaseId(targetLeaseId);
        setPersistedAgreementId(targetAgreementId);
      }
      await confirmAndSendLandlordLeaseAgreement(targetAgreementId);
      setFinalizedAgreement(agreement);
      setAgreementLanguage(agreement.language);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["landlord-lease-agreement", targetAgreementId] }),
        queryClient.invalidateQueries({ queryKey: ["landlord-pending-invitations"] }),
      ]);
      toast.success(t("agreementStep.reviewPreparedToast"));
    } catch (error) {
      const status = extractApiErrorStatus(error);
      if (status === 409) idempotencyRef.current = null;
      if (createdAgreementId) {
        void queryClient.invalidateQueries({ queryKey: ["landlord-lease-agreement", createdAgreementId] });
        void queryClient.invalidateQueries({ queryKey: ["landlord-pending-invitations"] });
      }
      setSubmitError(extractApiErrorMessage(error, t("confirm.errors.generic")));
    } finally {
      setIsSendingAgreement(false);
    }
  }, [activeAgreementId, activeLeaseId, createLease, invitationSession, isSendingAgreement, queryClient, selectedProperty, selectedRenterId, selectedTemplate, selectedUnit, t, terms]);

  const handleRefreshAgreement = useCallback(() => {
    if (activeAgreementId) void persistedAgreementQuery.refetch();
  }, [activeAgreementId, persistedAgreementQuery]);

  const handleResendAgreementInvitation = useCallback(async () => {
    if (!activeAgreementId || isResendingAgreement) return;
    setSubmitError(null);
    setIsResendingAgreement(true);
    try {
      await resendLandlordAgreementInvitation(activeAgreementId);
      toast.success(t("agreementWaiting.resentToast"));
    } catch (error) {
      setSubmitError(extractApiErrorMessage(error, t("confirm.errors.generic")));
    } finally {
      setIsResendingAgreement(false);
    }
  }, [activeAgreementId, isResendingAgreement, t]);

  const handleContinueToConfirm = useCallback(async () => {
    if (!activeAgreementId) return;
    setSubmitError(null);
    try {
      const fresh = await getLandlordLeaseAgreement(activeAgreementId);
      queryClient.setQueryData(["landlord-lease-agreement", activeAgreementId], fresh);
      if (!isAgreementConfirmedByBoth(fresh)) {
        setSubmitError(t("confirm.agreementRequired"));
        return;
      }
      setStep("confirm");
    } catch (error) {
      setSubmitError(extractApiErrorMessage(error, t("confirm.errors.generic")));
    }
  }, [activeAgreementId, queryClient, setStep, t]);

  const handleSubmitTenancy = useCallback(async () => {
    if (!selectedRenterId || !activeAgreementId || !activeLeaseId || isActivatingLease) return;
    setSubmitError(null);
    setIsActivatingLease(true);
    try {
      const fresh = await getLandlordLeaseAgreement(activeAgreementId);
      queryClient.setQueryData(["landlord-lease-agreement", activeAgreementId], fresh);
      if (!isAgreementConfirmedByBoth(fresh)) {
        setSubmitError(t("confirm.agreementRequired"));
        return;
      }
      await updateLandlordLeaseStatus(activeLeaseId, { status: "ACTIVE" });
      savePersistedInvitationSession(null);
      setInvitationSession(null);
      idempotencyRef.current = null;
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["landlord-pending-invitations"] }),
        queryClient.invalidateQueries({ queryKey: landlordRenterKeys.all }),
      ]);
      toast.success(t("confirm.toastCreated"));
      router.push(`/landlord/renters/${encodeURIComponent(selectedRenterId)}`);
    } catch (error) {
      const status = extractApiErrorStatus(error);
      if (status === 403) setSubmitError(extractApiErrorMessage(error, t("confirm.errors.restricted")));
      else if (status === 409) setSubmitError(extractApiErrorMessage(error, t("confirm.errors.conflict")));
      else setSubmitError(extractApiErrorMessage(error, t("confirm.errors.generic")));
    } finally {
      setIsActivatingLease(false);
    }
  }, [activeAgreementId, activeLeaseId, isActivatingLease, queryClient, router, selectedRenterId, t]);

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
    persistedAgreement,
    isAgreementReady,
    isSendingAgreement,
    isRefreshingAgreement: persistedAgreementQuery.isFetching,
    isResendingAgreement,
    submitError,
    isSubmitting: isActivatingLease || createLease.isPending,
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
    handleConfirmAndSendAgreement,
    handleRefreshAgreement,
    handleResendAgreementInvitation,
    handleContinueToConfirm,
    handleSubmitTenancy,
  };
}
