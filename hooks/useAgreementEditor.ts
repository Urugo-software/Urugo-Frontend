"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";

import type {
  Agreement,
  AgreementArticle,
  AgreementLanguage,
  SavedAgreementTemplate,
} from "@/types/agreement.types";
import {
  detectRemovedPlaceholders,
  getAgreementVariables,
  getArticlePlaceholders,
  isAgreementEditable,
  moveArticleUp,
  moveArticleDown,
  renumberArticles,
  resolveAgreementArticles,
  summarizeArticleChanges,
  updateArticle,
  deleteArticle,
  insertArticleAt,
  restoreStandardArticle,
  resetAllToStandardArticles,
  getDeletedStandardArticles,
  validateAgreementForFinalization,
  validateAgreementTemplate,
} from "@/utils/agreement-utils";
import type { AgreementEditorMode } from "@/components/dashboard/landlord/agreements/editor/EditorFooter";
import type { PlaceholderWarningState } from "@/components/dashboard/landlord/agreements/editor/PlaceholderWarningModal";
import { useArticleDragReorder } from "@/hooks/useArticleDragReorder";
import { CANONICAL_18_ARTICLES } from "@/data/agreement-templates";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import { createSafeId } from "@/utils/format";

export interface UseAgreementEditorOptions {
  mode?: AgreementEditorMode;
  onSave?: (agreement: Agreement) => void;
  onSend?: (agreement: Agreement) => void;
  onBack?: () => void;
  onPreview?: (agreement: Agreement) => void;
}

type AgreementReviewAction = "save" | "send";

function hasEditedStandardClauses(
  articles: AgreementArticle[],
  language: AgreementLanguage,
): boolean {
  return articles.some((art) => {
    if (!art.isStandard || !art.standardNumber) return false;
    const def = CANONICAL_18_ARTICLES.find(
      (d) => d.standardNumber === art.standardNumber,
    );
    if (!def) return false;
    const expectedTitle = language === "rw" ? def.titleRw : def.titleEn;
    const expectedContent = language === "rw" ? def.contentRw : def.contentEn;
    return (
      art.title.trim() !== expectedTitle.trim() ||
      art.content.trim() !== expectedContent.trim()
    );
  });
}

export function useAgreementEditor(
  initialAgreement: Agreement,
  options?: UseAgreementEditorOptions,
) {
  const router = useRouter();
  const tToast = useTranslations("landlord.hookFeedback.agreement");
  const upsertAgreement = useLandlordWorkspace((s) => s.upsertAgreement);

  const isTemplateMode = options?.mode === "template";

  const initialResolvedArticles = useMemo(
    () =>
      isTemplateMode
        ? renumberArticles(initialAgreement.articles)
        : resolveAgreementArticles(initialAgreement, initialAgreement.articles),
    [initialAgreement, isTemplateMode],
  );
  const [agreement, setAgreement] = useState<Agreement>(initialAgreement);
  const [articles, setArticles] = useState<AgreementArticle[]>(
    initialResolvedArticles,
  );
  const [language, setLanguage] = useState<AgreementLanguage>(
    initialAgreement.language,
  );
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [savedArticles, setSavedArticles] = useState<AgreementArticle[]>(
    initialResolvedArticles,
  );
  const [savedLanguage, setSavedLanguage] = useState<AgreementLanguage>(
    initialAgreement.language,
  );
  const [reviewAction, setReviewAction] =
    useState<AgreementReviewAction | null>(null);
  const [expandedArticleId, setExpandedArticleId] = useState<string | null>(
    initialResolvedArticles[0]?.id ?? null,
  );

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [isConfirmResetOpen, setIsConfirmResetOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [pendingLanguage, setPendingLanguage] =
    useState<AgreementLanguage | null>(null);
  const [pendingNavigation, setPendingNavigation] = useState<{
    targetUrl: string;
    isBackAction: boolean;
  } | null>(null);
  const [showValidation, setShowValidation] = useState(false);
  const [pendingPlaceholder, setPendingPlaceholder] = useState<{
    warning: PlaceholderWarningState;
    onConfirm: () => void;
  } | null>(null);

  const deletedStandardDefs = useMemo(
    () => getDeletedStandardArticles(articles, isTemplateMode ? undefined : agreement),
    [articles, agreement, isTemplateMode],
  );
  const agreementVariables = useMemo(
    () => getAgreementVariables(agreement, language),
    [agreement, language],
  );
  const validation = useMemo(
    () =>
      isTemplateMode
        ? validateAgreementTemplate(articles, language)
        : validateAgreementForFinalization(agreement, agreementVariables, articles),
    [isTemplateMode, agreement, agreementVariables, articles, language],
  );
  const articleChanges = useMemo(
    () => summarizeArticleChanges(savedArticles, articles),
    [savedArticles, articles],
  );

  const handleArticlesReordered = useCallback(
    (reorderedArticles: AgreementArticle[]) => {
      setArticles(reorderedArticles);
      setHasUnsavedChanges(true);
    },
    [],
  );
  const {
    draggedArticleId,
    dragOverArticleId,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd,
  } = useArticleDragReorder({
    articles,
    onReorder: handleArticlesReordered,
  });
  const draggedArticleIndex = draggedArticleId
    ? articles.findIndex((article) => article.id === draggedArticleId)
    : -1;

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const handleToggleExpand = useCallback((articleId: string) => {
    setExpandedArticleId((prev) => (prev === articleId ? null : articleId));
  }, []);

  const handleUpdateArticle = useCallback(
    (id: string, updates: { title?: string; content?: string }) => {
      setArticles((prev) => updateArticle(prev, id, updates));
      setHasUnsavedChanges(true);
    },
    [],
  );

  const handleMoveUp = useCallback((index: number) => {
    setArticles((prev) => moveArticleUp(prev, index));
    setHasUnsavedChanges(true);
  }, []);

  const handleMoveDown = useCallback((index: number) => {
    setArticles((prev) => moveArticleDown(prev, index));
    setHasUnsavedChanges(true);
  }, []);

  const commitDeleteArticle = useCallback(
    (id: string) => {
      setArticles((prev) => deleteArticle(prev, id));
      setHasUnsavedChanges(true);
      toast.success(tToast("clauseRemoved"));
    },
    [tToast],
  );

  const handleDeleteArticle = useCallback(
    (id: string) => {
      const target = articles.find((article) => article.id === id);
      const placeholders = target ? getArticlePlaceholders(target) : [];
      if (target && placeholders.length > 0) {
        setPendingPlaceholder({
          warning: {
            action: "delete",
            articleNumber: target.number,
            articleTitle: target.title,
            placeholders,
          },
          onConfirm: () => commitDeleteArticle(id),
        });
        return;
      }
      commitDeleteArticle(id);
    },
    [articles, commitDeleteArticle],
  );

  const handleAddCustomArticle = useCallback(
    (title: string, content: string, insertIndex?: number) => {
      const newArticle: AgreementArticle = {
        id: createSafeId("custom"),
        number: articles.length + 1,
        title: title.trim(),
        content: content.trim(),
        isStandard: false,
        isCustom: true,
      };
      const clampedIndex =
        typeof insertIndex === "number"
          ? Math.max(0, Math.min(articles.length, insertIndex))
          : articles.length;
      setArticles((prev) => insertArticleAt(prev, newArticle, clampedIndex));
      setExpandedArticleId(newArticle.id);
      setHasUnsavedChanges(true);
      setIsAddModalOpen(false);
      toast.success(tToast("customClauseAdded", { number: clampedIndex + 1 }));
    },
    [articles.length, tToast],
  );

  const handleRestoreStandardArticle = useCallback(
    (standardNumber: number) => {
      setArticles((prev) =>
        restoreStandardArticle(prev, standardNumber, language),
      );
      setHasUnsavedChanges(true);
      toast.success(tToast("clauseRestored", { number: standardNumber }));
    },
    [language, tToast],
  );

  const handleRestoreAll = useCallback(() => {
    setArticles((prev) =>
      deletedStandardDefs.reduce(
        (acc, def) => restoreStandardArticle(acc, def.standardNumber, language),
        prev,
      ),
    );
    setHasUnsavedChanges(true);
    setIsRestoreModalOpen(false);
    toast.success(tToast("allClausesRestored"));
  }, [deletedStandardDefs, language, tToast]);

  const handleResetEntireAgreement = useCallback(() => {
    const standard = resetAllToStandardArticles(language, agreement);
    setArticles(standard);
    setExpandedArticleId(standard[0]?.id ?? null);
    setHasUnsavedChanges(true);
    setIsConfirmResetOpen(false);
    toast.success(tToast("agreementReset"));
  }, [agreement, language, tToast]);

  const handleSelectTemplate = useCallback(
    (template: SavedAgreementTemplate) => {
      const workingArticles = resolveAgreementArticles(
        agreement,
        template.articles.map((art, idx) => ({
          ...art,
          id: createSafeId(`art-tpl-${idx + 1}`),
          number: idx + 1,
        })),
        language,
      );
      setArticles(workingArticles);
      setExpandedArticleId(workingArticles[0]?.id ?? null);
      setHasUnsavedChanges(true);
      setIsTemplateModalOpen(false);
      toast.success(tToast("templateLoaded", { name: template.name }));
    },
    [agreement, language, tToast],
  );

  const handleSelectStandard = useCallback(() => {
    const standard = resetAllToStandardArticles(language, agreement);
    setArticles(standard);
    setExpandedArticleId(standard[0]?.id ?? null);
    setHasUnsavedChanges(true);
    setIsTemplateModalOpen(false);
    toast.success(tToast("standardLoaded"));
  }, [agreement, language, tToast]);

  const applyLanguageSwitch = useCallback(
    (newLang: AgreementLanguage) => {
      const translatedArticles = articles.map((art) => {
        if (art.isStandard && art.standardNumber) {
          const def = CANONICAL_18_ARTICLES.find(
            (d) => d.standardNumber === art.standardNumber,
          );
          if (def) {
            return {
              ...art,
              title: newLang === "rw" ? def.titleRw : def.titleEn,
              content: newLang === "rw" ? def.contentRw : def.contentEn,
            };
          }
        }
        return art;
      });

      const updated: Agreement = {
        ...agreement,
        articles: translatedArticles,
        language: newLang,
        updatedAt: new Date().toISOString(),
      };

      setLanguage(newLang);
      setAgreement(updated);
      setArticles(translatedArticles);
      setHasUnsavedChanges(true);
      setPendingLanguage(null);
      options?.onSave?.(updated);
      toast.success(
        tToast("languageSwitched", {
          language: newLang === "rw" ? "Kinyarwanda" : "English",
        }),
      );
    },
    [agreement, articles, options, tToast],
  );

  const handleLanguageToggle = useCallback(
    (newLang: AgreementLanguage) => {
      if (newLang === language) return;
      if (hasUnsavedChanges || hasEditedStandardClauses(articles, language)) {
        setPendingLanguage(newLang);
        return;
      }
      applyLanguageSwitch(newLang);
    },
    [language, hasUnsavedChanges, articles, applyLanguageSwitch],
  );

  const commitSaveDraft = useCallback(() => {
    const updatedDraft: Agreement = {
      ...agreement,
      articles,
      language,
      updatedAt: new Date().toISOString(),
    };

    setAgreement(updatedDraft);
    setSavedArticles(updatedDraft.articles);
    setSavedLanguage(updatedDraft.language);
    setHasUnsavedChanges(false);
    setShowValidation(false);
    if (!isTemplateMode) {
      upsertAgreement(updatedDraft);
    }
    options?.onSave?.(updatedDraft);
    if (!isTemplateMode) {
      toast.success(tToast("draftSaved"));
    }
  }, [articles, language, agreement, isTemplateMode, upsertAgreement, options, tToast]);

  const findRemovedPlaceholderWarning = useCallback((): PlaceholderWarningState | null => {
    const savedById = new Map(
      savedArticles.map((article) => [article.id, article]),
    );
    for (const current of articles) {
      const previous = savedById.get(current.id);
      if (!previous) continue;
      const removed = detectRemovedPlaceholders(
        previous,
        current.title,
        current.content,
      );
      if (removed.length > 0) {
        return {
          action: "update",
          articleNumber: current.number,
          articleTitle: current.title,
          placeholders: removed,
        };
      }
    }
    return null;
  }, [savedArticles, articles]);

  const handleSaveDraft = useCallback(() => {
    if (!isAgreementEditable(agreement.status)) {
      toast.error(tToast("signedVersionLocked"));
      return;
    }
    if (!validation.isValid) {
      setShowValidation(true);
      toast.error(tToast("validationErrorSave"));
      return;
    }

    const warning = findRemovedPlaceholderWarning();
    if (warning) {
      setPendingPlaceholder({
        warning,
        onConfirm: () => setReviewAction("save"),
      });
      return;
    }

    setReviewAction("save");
  }, [agreement.status, validation, findRemovedPlaceholderWarning, tToast]);

  const commitSendToRenter = useCallback(() => {
    const resolvedChangeRequests = agreement.changeRequests?.map((cr) =>
      cr.status === "Pending" ? { ...cr, status: "Accepted" as const } : cr,
    );

    const finalizedAgreement: Agreement = {
      ...agreement,
      articles,
      language,
      status: "Sent",
      changeRequests: resolvedChangeRequests,
      updatedAt: new Date().toISOString(),
      version: agreement.version + 1,
    };

    setAgreement(finalizedAgreement);
    setSavedArticles(finalizedAgreement.articles);
    setSavedLanguage(finalizedAgreement.language);
    setHasUnsavedChanges(false);
    upsertAgreement(finalizedAgreement);
    toast.success(tToast("sentToRenter", { name: agreement.renter.name }));
    if (options?.onSend) {
      options.onSend(finalizedAgreement);
    } else {
      router.push(`/landlord/agreements/${agreement.id}`);
    }
  }, [
    articles,
    language,
    agreement,
    upsertAgreement,
    router,
    options,
    tToast,
  ]);

  const handleSendToRenter = useCallback(() => {
    if (!isAgreementEditable(agreement.status)) {
      toast.error(tToast("signedVersionLocked"));
      return;
    }
    if (!validation.isValid) {
      setShowValidation(true);
      toast.error(tToast("validationErrorSend"));
      return;
    }

    const warning = findRemovedPlaceholderWarning();
    if (warning) {
      setPendingPlaceholder({
        warning,
        onConfirm: () => setReviewAction("send"),
      });
      return;
    }

    setReviewAction("send");
  }, [agreement.status, validation, findRemovedPlaceholderWarning, tToast]);

  const handleApprovePlaceholderWarning = useCallback(() => {
    const pending = pendingPlaceholder;
    setPendingPlaceholder(null);
    pending?.onConfirm();
  }, [pendingPlaceholder]);

  const handleDeclinePlaceholderWarning = useCallback(() => {
    setPendingPlaceholder(null);
  }, []);

  const handleConfirmReview = useCallback(() => {
    const action = reviewAction;
    setReviewAction(null);

    if (action === "save") {
      commitSaveDraft();
    } else if (action === "send") {
      commitSendToRenter();
    }
  }, [reviewAction, commitSaveDraft, commitSendToRenter]);

  const handleCancelReview = useCallback(() => {
    setReviewAction(null);
  }, []);

  const handleOpenPreview = useCallback(() => {
    if (!validation.isValid) {
      setShowValidation(true);
      toast.error(tToast("validationErrorPreview"));
      return;
    }

    const workingAgreement: Agreement = {
      ...agreement,
      articles,
      language,
      updatedAt: new Date().toISOString(),
    };
    setAgreement(workingAgreement);
    if (!isTemplateMode) {
      options?.onSave?.(workingAgreement);
    }
    options?.onPreview?.(workingAgreement);
    setIsPreviewMode(true);
  }, [agreement, articles, language, isTemplateMode, validation, options, tToast]);

  const handleClosePreview = useCallback(() => {
    setIsPreviewMode(false);
  }, []);

  const executeNavigation = useCallback(
    (targetUrl: string, isBackAction: boolean) => {
      setPendingNavigation(null);
      if (isBackAction && options?.onBack) {
        options.onBack();
      } else {
        router.push(targetUrl);
      }
    },
    [options, router],
  );

  const handleNavigateAway = useCallback(
    (targetUrl: string, isBackAction = false) => {
      if (hasUnsavedChanges) {
        setPendingNavigation({ targetUrl, isBackAction });
        return;
      }
      executeNavigation(targetUrl, isBackAction);
    },
    [hasUnsavedChanges, executeNavigation],
  );

  return {
    agreement,
    articles,
    language,
    hasUnsavedChanges,
    expandedArticleId,
    deletedStandardDefs,
    validation,
    articleChanges,
    savedLanguage,
    hasReviewLanguageChange: savedLanguage !== language,
    isReviewOpen: reviewAction !== null,
    reviewAction,
    showValidation,
    setShowValidation,
    isAddModalOpen,
    isRestoreModalOpen,
    isConfirmResetOpen,
    isTemplateModalOpen,
    pendingLanguage,
    pendingNavigation,
    isPreviewMode,
    setIsPreviewMode,
    handleOpenPreview,
    handleClosePreview,
    setIsAddModalOpen,
    setIsRestoreModalOpen,
    setIsConfirmResetOpen,
    setIsTemplateModalOpen,
    cancelLanguageSwitch: () => setPendingLanguage(null),
    confirmLanguageSwitch: () => {
      if (pendingLanguage) applyLanguageSwitch(pendingLanguage);
    },
    cancelNavigateAway: () => setPendingNavigation(null),
    confirmNavigateAway: () => {
      if (pendingNavigation) {
        executeNavigation(
          pendingNavigation.targetUrl,
          pendingNavigation.isBackAction,
        );
      }
    },
    draggedArticleId,
    draggedArticleIndex,
    dragOverArticleId,
    handleArticleDragStart: handleDragStart,
    handleArticleDragOver: handleDragOver,
    handleArticleDragLeave: handleDragLeave,
    handleArticleDrop: handleDrop,
    handleArticleDragEnd: handleDragEnd,
    handleToggleExpand,
    handleUpdateArticle,
    handleMoveUp,
    handleMoveDown,
    handleDeleteArticle,
    commitDeleteArticle,
    placeholderWarning: pendingPlaceholder?.warning ?? null,
    handleApprovePlaceholderWarning,
    handleDeclinePlaceholderWarning,
    handleAddCustomArticle,
    handleRestoreStandardArticle,
    handleRestoreAll,
    handleResetEntireAgreement,
    handleSelectTemplate,
    handleSelectStandard,
    handleLanguageToggle,
    handleSaveDraft,
    handleSendToRenter,
    handleConfirmReview,
    handleCancelReview,
    handleNavigateAway,
  };
}
