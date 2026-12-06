"use client";

import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import type {
  Agreement,
  AgreementArticle,
  AgreementLanguage,
  RenterChangeRequest,
} from "@/types/agreement.types";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import { useInlineArticleEditor } from "@/hooks/useInlineArticleEditor";
import {
  createAgreementVersionDraft,
  isAgreementEditable,
  resolveAgreementArticles,
  summarizeArticleChanges,
  validateAgreementForFinalization,
} from "@/utils/agreement-utils";
import { createSafeId } from "@/utils/format";

interface PendingPreviewReview {
  nextArticles: AgreementArticle[];
  action: "save" | "send";
}

export function useAgreementPreview(initialAgreement: Agreement) {
  const router = useRouter();
  const tToast = useTranslations("landlord.hookFeedback.agreement");
  const upsertAgreement = useLandlordWorkspace((s) => s.upsertAgreement);
  const storeAgreement = useLandlordWorkspace((s) =>
    s.agreements.find((a) => a.id === initialAgreement.id),
  );
  const agreement = storeAgreement ?? initialAgreement;

  const [activeLanguage, setActiveLanguage] = useState<AgreementLanguage>(
    initialAgreement.language,
  );
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [isLandlordSignOpen, setIsLandlordSignOpen] = useState(false);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [showValidationBanner, setShowValidationBanner] = useState(false);
  const [pendingReview, setPendingReview] =
    useState<PendingPreviewReview | null>(null);

  const visibleArticles = useMemo(
    () => resolveAgreementArticles(agreement, agreement.articles),
    [agreement],
  );

  const handleRequestInlineSave = useCallback(
    ({ nextArticles }: { nextArticles: AgreementArticle[] }) => {
      setPendingReview({ nextArticles, action: "save" });
    },
    [],
  );

  const handleRequestInlineDelete = useCallback(
    ({ nextArticles }: { nextArticles: AgreementArticle[] }) => {
      setPendingReview({ nextArticles, action: "save" });
    },
    [],
  );

  const {
    sourceVariables,
    isArticlePickerOpen,
    setIsArticlePickerOpen,
    inlineEditor,
    placeholderWarning,
    handleApprovePlaceholderWarning,
    handleDeclinePlaceholderWarning,
    handleSelectArticleToEdit,
    handleSelectArticleByNumber,
    clearInlineEditing,
  } = useInlineArticleEditor({
    agreement,
    visibleArticles,
    activeLanguage,
    onSyncLanguage: setActiveLanguage,
    onRequestSave: handleRequestInlineSave,
    onRequestDelete: handleRequestInlineDelete,
  });

  const validation = useMemo(
    () =>
      validateAgreementForFinalization(
        agreement,
        sourceVariables,
        visibleArticles,
      ),
    [agreement, sourceVariables, visibleArticles],
  );

  const commitUpdate = useCallback(
    (updater: (prev: Agreement) => Agreement) => {
      upsertAgreement(updater(agreement));
    },
    [agreement, upsertAgreement],
  );

  const handleConfirmReview = useCallback(() => {
    if (!pendingReview) return;
    const { nextArticles, action } = pendingReview;
    setPendingReview(null);

    if (!isAgreementEditable(agreement.status)) {
      toast.error(tToast("signedVersionLocked"));
      return;
    }

    const now = new Date().toISOString();
    if (action === "save") {
      commitUpdate((prev) => ({
        ...prev,
        articles: nextArticles,
        updatedAt: now,
      }));
      clearInlineEditing();
      setShowValidationBanner(false);
      toast.success(tToast("draftSaved"));
      return;
    }

    const resolvedChangeRequests = agreement.changeRequests?.map((cr) =>
      cr.status === "Pending" ? { ...cr, status: "Accepted" as const } : cr,
    );
    commitUpdate((prev) => ({
      ...prev,
      articles: nextArticles,
      status: "Sent",
      changeRequests: resolvedChangeRequests,
      version: prev.version + 1,
      updatedAt: now,
    }));
    clearInlineEditing();
    setShowValidationBanner(false);
    toast.success(tToast("sentForReview", { name: agreement.renter.name }));
  }, [
    pendingReview,
    agreement.status,
    agreement.changeRequests,
    agreement.renter.name,
    commitUpdate,
    clearInlineEditing,
    tToast,
  ]);

  const handleSubmitChangeRequest = useCallback(
    (newRequest: RenterChangeRequest) => {
      commitUpdate((prev) => ({
        ...prev,
        status: "Changes Requested",
        updatedAt: new Date().toISOString(),
        changeRequests: [...(prev.changeRequests || []), newRequest],
      }));
    },
    [commitUpdate],
  );

  const handleOpenLandlordSign = useCallback(() => {
    if (!validation.isValid) {
      setShowValidationBanner(true);
      toast.error(tToast("validationErrorSend"));
      return;
    }
    setIsLandlordSignOpen(true);
  }, [validation.isValid, tToast]);

  const handleLandlordSign = useCallback(
    (signerName: string) => {
      const now = new Date().toISOString();
      commitUpdate((prev) => ({
        ...prev,
        status: prev.renterSignature ? "Signed" : "Awaiting Renter Signature",
        updatedAt: now,
        landlordSignature: {
          signedBy: signerName,
          nationalId: prev.landlord.nationalId,
          signedAt: now,
          signatureType: "Electronic",
        },
      }));
    },
    [commitUpdate],
  );

  const handleRenterSign = useCallback(
    (signerName: string) => {
      const now = new Date().toISOString();
      commitUpdate((prev) => ({
        ...prev,
        status: prev.landlordSignature
          ? "Signed"
          : "Awaiting Landlord Signature",
        updatedAt: now,
        renterSignature: {
          signedBy: signerName,
          nationalId: prev.renter.nationalId,
          signedAt: now,
          signatureType: "Electronic",
        },
      }));
    },
    [commitUpdate],
  );

  const handleSendDraft = useCallback(() => {
    if (!isAgreementEditable(agreement.status)) {
      toast.error(tToast("signedVersionLocked"));
      return;
    }
    if (!validation.isValid) {
      setShowValidationBanner(true);
      toast.error(tToast("validationErrorSend"));
      return;
    }
    setPendingReview({ nextArticles: visibleArticles, action: "send" });
  }, [agreement.status, validation.isValid, visibleArticles, tToast]);

  const handleCancelAgreement = useCallback(() => {
    commitUpdate((prev) => ({
      ...prev,
      status: "Cancelled",
      updatedAt: new Date().toISOString(),
    }));
    setIsCancelConfirmOpen(false);
    toast.success(tToast("cancelled"));
  }, [commitUpdate, tToast]);

  const handleCreateRenewalDraft = useCallback(() => {
    const newId = createSafeId("agr");
    const renewalDraft = createAgreementVersionDraft(agreement, newId);
    upsertAgreement(renewalDraft);
    toast.success(tToast("renewalDraftCreated"));
    router.push(`/landlord/agreements/${newId}/edit`);
  }, [agreement, upsertAgreement, router, tToast]);

  const handleSignFromSimulator = useCallback(
    (signerName: string) => {
      handleRenterSign(signerName);
      setIsSimulatorOpen(false);
    },
    [handleRenterSign],
  );

  const reviewChanges = useMemo(
    () =>
      summarizeArticleChanges(
        visibleArticles,
        pendingReview?.nextArticles ?? visibleArticles,
      ),
    [visibleArticles, pendingReview],
  );

  return {
    agreement,
    visibleArticles,
    activeLanguage,
    validation,
    showValidationBanner,
    isSimulatorOpen,
    isLandlordSignOpen,
    isCancelConfirmOpen,
    isArticlePickerOpen,
    inlineEditor,
    placeholderWarning,
    pendingReview,
    reviewChanges,
    setActiveLanguage,
    setIsSimulatorOpen,
    setIsLandlordSignOpen,
    setIsCancelConfirmOpen,
    setIsArticlePickerOpen,
    handleApprovePlaceholderWarning,
    handleDeclinePlaceholderWarning,
    handleOpenLandlordSign,
    handleSelectArticleToEdit,
    handleSelectArticleByNumber,
    handleConfirmReview,
    handleCancelReview: () => setPendingReview(null),
    handleSubmitChangeRequest,
    handleLandlordSign,
    handleSendDraft,
    handleCancelAgreement,
    handleCreateRenewalDraft,
    handleSignFromSimulator,
  };
}
