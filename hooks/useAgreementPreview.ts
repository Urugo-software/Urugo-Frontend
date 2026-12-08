"use client";

import { useCallback, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { useUpdateLandlordLeaseStatus } from "@/hooks/query/landlord-leases.hooks";
import {
  useSendLandlordLeaseAgreementForReview,
  useUpdateLandlordLeaseAgreement,
} from "@/hooks/query/lease-agreements.hooks";
import { useInlineArticleEditor } from "@/hooks/useInlineArticleEditor";
import type {
  Agreement,
  AgreementArticle,
  AgreementLanguage,
} from "@/types/agreement.types";
import {
  isAgreementEditable,
  resolveAgreementArticles,
  summarizeArticleChanges,
  validateAgreementForFinalization,
} from "@/utils/agreement-utils";
import { extractApiErrorMessage } from "@/utils/rental-debt";

interface PendingPreviewReview {
  nextArticles: AgreementArticle[];
  action: "save" | "send";
}

interface PreviewLeaseMeta {
  leaseId?: string;
  leaseStatus?: string;
}

export function useAgreementPreview(
  agreement: Agreement,
  leaseMeta?: PreviewLeaseMeta,
) {
  const tToast = useTranslations("landlord.hookFeedback.agreement");
  const updateAgreement = useUpdateLandlordLeaseAgreement();
  const sendForReview = useSendLandlordLeaseAgreementForReview();
  const updateLeaseStatus = useUpdateLandlordLeaseStatus();

  const [activeLanguage, setActiveLanguage] = useState<AgreementLanguage>(
    agreement.language,
  );
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);
  const [isArticlePickerOpen, setIsArticlePickerOpen] = useState(false);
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
    () => validateAgreementForFinalization(agreement, sourceVariables, visibleArticles),
    [agreement, sourceVariables, visibleArticles],
  );

  const handleConfirmReview = useCallback(async () => {
    if (!pendingReview) return;
    const { nextArticles, action } = pendingReview;
    setPendingReview(null);

    if (!isAgreementEditable(agreement.status)) {
      toast.error(tToast("signedVersionLocked"));
      return;
    }

    try {
      await updateAgreement.mutateAsync({
        id: agreement.id,
        payload: { language: activeLanguage, articles: nextArticles },
      });
      if (action === "send") {
        await sendForReview.mutateAsync(agreement.id);
        toast.success(tToast("sentForReview", { name: agreement.renter.name }));
      } else {
        toast.success(tToast("draftSaved"));
      }
      clearInlineEditing();
      setShowValidationBanner(false);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, tToast("validationErrorSend")));
    }
  }, [
    pendingReview,
    agreement.id,
    agreement.status,
    agreement.renter.name,
    activeLanguage,
    updateAgreement,
    sendForReview,
    clearInlineEditing,
    tToast,
  ]);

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

  const leaseId = leaseMeta?.leaseId;
  const leaseStatus = leaseMeta?.leaseStatus;
  const canCancelPendingLease = Boolean(leaseId && leaseStatus === "PENDING");

  const handleCancelAgreement = useCallback(async () => {
    if (!leaseId || leaseStatus !== "PENDING") {
      setIsCancelConfirmOpen(false);
      return;
    }
    try {
      await updateLeaseStatus.mutateAsync({
        leaseId,
        status: "INACTIVE",
        notes: "Pending lease cancelled from agreement preview",
      });
      setIsCancelConfirmOpen(false);
      toast.success(tToast("cancelled"));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, tToast("cancelled")));
    }
  }, [leaseId, leaseStatus, updateLeaseStatus, tToast]);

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
    canCancelPendingLease,
    isCancelling: updateLeaseStatus.isPending,
    isCancelConfirmOpen,
    isArticlePickerOpen,
    inlineEditor,
    placeholderWarning,
    pendingReview,
    reviewChanges,
    setActiveLanguage,
    setIsCancelConfirmOpen,
    setIsArticlePickerOpen,
    handleApprovePlaceholderWarning,
    handleDeclinePlaceholderWarning,
    handleSelectArticleToEdit,
    handleSelectArticleByNumber,
    handleConfirmReview,
    handleCancelReview: () => setPendingReview(null),
    handleSendDraft,
    handleCancelAgreement,
  };
}
