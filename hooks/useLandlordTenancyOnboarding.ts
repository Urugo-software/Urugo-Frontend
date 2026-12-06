"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import toast from "react-hot-toast";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import { getRegistrationRequestStatusRequest } from "@/api/registration.api";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { useCreateLandlordLease } from "@/hooks/query/landlord-leases.hooks";
import { useLandlordRenter } from "@/hooks/query/landlord-renters.hooks";
import type { AgreementArticle, AgreementLanguage } from "@/types/agreement.types";
import { extractApiErrorMessage, extractApiErrorStatus } from "@/utils/rental-debt";
import {
  buildLeaseCreatePayload,
  buildLeasePayloadSignature,
  generateOnboardingAgreementPreview,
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

export function useLandlordTenancyOnboarding() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useTranslations("landlord.renters.onboarding");
  const authQuery = useAuthSession();
  const createLease = useCreateLandlordLease();

  const initialRenterId = searchParams.get("renterId")?.trim() || null;
  const [step, setStep] = useState<OnboardingStepId>(initialRenterId ? "obligation" : "renter");
  const [selectedRenterId, setSelectedRenterId] = useState<string | null>(initialRenterId);
  const [invitationSession, setInvitationSession] = useState<PersistedInvitationSession | null>(
    () => loadPersistedInvitationSession(),
  );
  const [selectedProperty, setSelectedProperty] = useState<OnboardingPropertyItem | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<PropertyUnitDto | null>(null);
  const [terms, setTerms] = useState<OnboardingTermsDraft>(INITIAL_TERMS);
  const [agreementLanguage, setAgreementLanguage] = useState<AgreementLanguage>(locale === "rw" ? "rw" : "en");
  const [customArticles, setCustomArticles] = useState<AgreementArticle[] | undefined>(undefined);
  const [termsError, setTermsError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const idempotencyRef = useRef<{ signature: string; key: string } | null>(null);

  const renterQuery = useLandlordRenter(selectedRenterId ?? "");

  const invitationStatusQuery = useQuery({
    queryKey: ["landlord-onboarding-invitation", invitationSession?.requestId],
    queryFn: async () => (await getRegistrationRequestStatusRequest(invitationSession!.requestId)).data.data,
    enabled: Boolean(invitationSession?.requestId) && step === "renter",
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "PENDING_EMAIL_VERIFICATION" || status === "PENDING_PASSWORD_SETUP" || status === "PENDING_CONSENT"
        ? 15_000
        : false;
    },
  });

  const handleSelectRenter = useCallback((renterId: string) => {
    setSelectedRenterId(renterId);
    setSubmitError(null);
    setStep("obligation");
  }, []);

  const handleInvitationStarted = useCallback((requestId: string) => {
    const next = { requestId, createdAt: new Date().toISOString() };
    savePersistedInvitationSession(next);
    setInvitationSession(next);
  }, []);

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
    setCustomArticles(undefined);
    setSubmitError(null);
    router.push("/landlord/renters");
  }, [router]);

  const handleSelectProperty = useCallback((property: OnboardingPropertyItem | null) => {
    setSelectedProperty(property);
    setSelectedUnit(null);
    setCustomArticles(undefined);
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
    setCustomArticles(undefined);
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
    setCustomArticles(undefined);
    setTerms((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleContinueFromTerms = useCallback(() => {
    if (!selectedRenterId || !selectedProperty) return;
    const built = buildLeaseCreatePayload({
      renterId: selectedRenterId,
      property: selectedProperty,
      unit: selectedUnit,
      terms,
    });
    if (!built.valid) {
      setTermsError(t(`terms.errors.${built.code}`));
      return;
    }
    setTermsError(null);
    setStep("agreement");
  }, [selectedProperty, selectedRenterId, selectedUnit, t, terms]);

  const agreementPreview = useMemo(() => {
    if (!renterQuery.data || !selectedProperty) return null;
    return generateOnboardingAgreementPreview({
      landlordName: authQuery.data?.name ?? "",
      renter: renterQuery.data,
      property: selectedProperty,
      unit: selectedUnit,
      terms,
      language: agreementLanguage,
      customArticles,
    });
  }, [agreementLanguage, authQuery.data?.name, customArticles, renterQuery.data, selectedProperty, selectedUnit, terms]);

  const handleEditArticle = useCallback(
    (articleId: string, content: string) => {
      const base = agreementPreview?.rawArticles ?? [];
      setCustomArticles(base.map((a) => (a.id === articleId ? { ...a, content } : a)));
    },
    [agreementPreview?.rawArticles],
  );

  const handleChangeLanguage = useCallback((lang: AgreementLanguage) => {
    setAgreementLanguage(lang);
    setCustomArticles(undefined);
  }, []);

  const handleSubmitTenancy = useCallback(async () => {
    if (!selectedRenterId || !selectedProperty || createLease.isPending) return;
    setSubmitError(null);
    const built = buildLeaseCreatePayload({
      renterId: selectedRenterId,
      property: selectedProperty,
      unit: selectedUnit,
      terms,
    });
    if (!built.valid) {
      setSubmitError(t(`terms.errors.${built.code}`));
      return;
    }
    const signature = buildLeasePayloadSignature(built.payload);
    const idempotencyKey =
      idempotencyRef.current?.signature === signature
        ? idempotencyRef.current.key
        : crypto.randomUUID();
    idempotencyRef.current = { signature, key: idempotencyKey };

    try {
      const result = await createLease.mutateAsync({ payload: built.payload, idempotencyKey });
      savePersistedInvitationSession(null);
      setInvitationSession(null);
      idempotencyRef.current = null;
      toast.success(result.replayed ? t("confirm.toastReplayed") : t("confirm.toastCreated"));
      router.push(`/landlord/renters/${encodeURIComponent(selectedRenterId)}`);
    } catch (error) {
      const status = extractApiErrorStatus(error);
      if (status === 409) idempotencyRef.current = null;
      if (status === 403) {
        setSubmitError(extractApiErrorMessage(error, t("confirm.errors.restricted")));
      } else if (status === 409) {
        setSubmitError(extractApiErrorMessage(error, t("confirm.errors.conflict")));
      } else {
        setSubmitError(extractApiErrorMessage(error, t("confirm.errors.generic")));
      }
    }
  }, [createLease, router, selectedProperty, selectedRenterId, selectedUnit, t, terms]);

  return {
    step,
    setStep,
    selectedRenterId,
    renterQuery,
    invitationSession,
    invitationStatusQuery,
    selectedProperty,
    selectedUnit,
    terms,
    termsError,
    agreementLanguage,
    agreementPreview,
    submitError,
    isSubmitting: createLease.isPending,
    handleSelectRenter,
    handleInvitationStarted,
    handleDismissInvitation,
    handleDeclineOnboarding,
    handleSelectProperty,
    handleSelectUnit,
    handleUpdateTerms,
    handleContinueFromTerms,
    handleEditArticle,
    handleChangeLanguage,
    handleSubmitTenancy,
  };
}
