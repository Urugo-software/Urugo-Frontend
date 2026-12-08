"use client";

import { useCallback, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { CANONICAL_18_ARTICLES } from "@/data/agreement-templates";
import type {
  Agreement,
  AgreementArticle,
  AgreementLanguage,
} from "@/types/agreement.types";
import type { InlineArticleEditorControl } from "@/components/dashboard/landlord/agreements/preview/document/DocumentArticleItem";
import type { PlaceholderWarningState } from "@/components/dashboard/landlord/agreements/editor/PlaceholderWarningModal";
import {
  deleteArticle,
  detectRemovedPlaceholders,
  findUnresolvedPlaceholders,
  getAgreementVariables,
  getArticlePlaceholders,
  isAgreementEditable,
  selectVisibleArticleByNumber,
  updateArticle,
} from "@/utils/agreement-utils";

interface PendingPlaceholderConfirmation {
  warning: PlaceholderWarningState;
  onConfirm: () => void;
}

interface UseInlineArticleEditorOptions {
  agreement: Agreement;
  visibleArticles: AgreementArticle[];
  activeLanguage: AgreementLanguage;
  isTemplateMode?: boolean;
  autoCloseOnSave?: boolean;
  onSyncLanguage?: (language: AgreementLanguage) => void;
  onRequestSave: (payload: {
    articleId: string;
    updates: { title: string; content: string };
    nextArticles: AgreementArticle[];
  }) => void;
  onRequestDelete?: (payload: {
    articleId: string;
    nextArticles: AgreementArticle[];
  }) => void;
}

function scrollToContractArticle(articleId: string) {
  if (typeof window === "undefined") return;
  window.requestAnimationFrame(() => {
    const element = document.getElementById(`contract-article-${articleId}`);
    element?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

export function useInlineArticleEditor({
  agreement,
  visibleArticles,
  activeLanguage,
  isTemplateMode = false,
  autoCloseOnSave = false,
  onSyncLanguage,
  onRequestSave,
  onRequestDelete,
}: UseInlineArticleEditorOptions) {
  const tToast = useTranslations("landlord.hookFeedback.agreement");
  const tValidation = useTranslations("landlord.agreements.editor.validation");
  const tInline = useTranslations("landlord.agreements.preview.inlineEditor");

  const [isArticlePickerOpen, setIsArticlePickerOpen] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [highlightedArticleId, setHighlightedArticleId] = useState<string | null>(
    null,
  );
  const [draftTitle, setDraftTitle] = useState("");
  const [draftContent, setDraftContent] = useState("");
  const [inlineError, setInlineError] = useState<string | null>(null);
  const [pendingPlaceholder, setPendingPlaceholder] =
    useState<PendingPlaceholderConfirmation | null>(null);

  const sourceVariables = useMemo(
    () => getAgreementVariables(agreement, agreement.language),
    [agreement],
  );

  const handleSelectArticleToEdit = useCallback(
    (articleId: string) => {
      if (!isAgreementEditable(agreement.status)) {
        toast.error(tToast("signedVersionLocked"));
        return;
      }

      if (editingArticleId && editingArticleId !== articleId) {
        const currentEditing = visibleArticles.find(
          (article) => article.id === editingArticleId,
        );
        const hasUnsavedInlineEdit = Boolean(
          currentEditing &&
            (draftTitle !== currentEditing.title ||
              draftContent !== currentEditing.content),
        );
        if (hasUnsavedInlineEdit) {
          setInlineError(tInline("unsavedSwitchError"));
          scrollToContractArticle(editingArticleId);
          return;
        }
      }

      const target = visibleArticles.find((article) => article.id === articleId);
      if (!target) return;

      if (activeLanguage !== agreement.language && onSyncLanguage) {
        onSyncLanguage(agreement.language);
      }

      setEditingArticleId(target.id);
      setHighlightedArticleId(target.id);
      setDraftTitle(target.title);
      setDraftContent(target.content);
      setInlineError(null);
      setIsArticlePickerOpen(false);
      scrollToContractArticle(target.id);
    },
    [
      agreement.status,
      agreement.language,
      activeLanguage,
      editingArticleId,
      draftTitle,
      draftContent,
      visibleArticles,
      onSyncLanguage,
      tToast,
      tInline,
    ],
  );

  const handleSelectArticleByNumber = useCallback(
    (articleNumber: number) => {
      const result = selectVisibleArticleByNumber(visibleArticles, articleNumber);
      if (result.ok) {
        handleSelectArticleToEdit(result.article.id);
      } else {
        setIsArticlePickerOpen(true);
      }
    },
    [visibleArticles, handleSelectArticleToEdit],
  );

  const handleDraftChange = useCallback(
    (updates: { title?: string; content?: string }) => {
      if (updates.title !== undefined) setDraftTitle(updates.title);
      if (updates.content !== undefined) setDraftContent(updates.content);
      setInlineError(null);
    },
    [],
  );

  const handleCancelInlineEdit = useCallback(() => {
    setEditingArticleId(null);
    setInlineError(null);
  }, []);

  const canResetArticle = useCallback(
    (article: AgreementArticle) => {
      if (!article.isStandard || !article.standardNumber) return false;
      const def = CANONICAL_18_ARTICLES.find(
        (item) => item.standardNumber === article.standardNumber,
      );
      if (!def) return false;
      const defaultTitle =
        agreement.language === "rw" ? def.titleRw : def.titleEn;
      const defaultContent =
        agreement.language === "rw" ? def.contentRw : def.contentEn;
      return (
        draftTitle.trim() !== defaultTitle.trim() ||
        draftContent.trim() !== defaultContent.trim()
      );
    },
    [agreement.language, draftTitle, draftContent],
  );

  const handleResetInlineArticle = useCallback(
    (article: AgreementArticle) => {
      if (!article.standardNumber) return;
      const def = CANONICAL_18_ARTICLES.find(
        (item) => item.standardNumber === article.standardNumber,
      );
      if (!def) return;
      setDraftTitle(agreement.language === "rw" ? def.titleRw : def.titleEn);
      setDraftContent(
        agreement.language === "rw" ? def.contentRw : def.contentEn,
      );
      setInlineError(null);
    },
    [agreement.language],
  );

  const handleRequestSaveInline = useCallback(() => {
    if (!isAgreementEditable(agreement.status)) {
      toast.error(tToast("signedVersionLocked"));
      return;
    }
    if (!editingArticleId) return;

    const current = visibleArticles.find(
      (article) => article.id === editingArticleId,
    );
    if (!current) return;

    const trimmedTitle = draftTitle.trim();
    const trimmedContent = draftContent.trim();

    if (!trimmedTitle) {
      setInlineError(tValidation("missingTitle", { number: current.number }));
      return;
    }
    if (!trimmedContent) {
      setInlineError(tValidation("emptyContent", { number: current.number }));
      return;
    }

    if (!isTemplateMode) {
      const unresolved = Array.from(
        new Set([
          ...findUnresolvedPlaceholders(trimmedTitle, sourceVariables),
          ...findUnresolvedPlaceholders(trimmedContent, sourceVariables),
        ]),
      );
      if (unresolved.length > 0) {
        setInlineError(
          tValidation("unresolvedPlaceholders", {
            number: current.number,
            placeholders: unresolved.join(", "),
          }),
        );
        return;
      }
    }

    const updates = { title: trimmedTitle, content: trimmedContent };
    const nextArticles = updateArticle(
      visibleArticles,
      editingArticleId,
      updates,
    );

    const proceedSave = () => {
      onRequestSave({ articleId: editingArticleId, updates, nextArticles });
      if (autoCloseOnSave) {
        setEditingArticleId(null);
        setInlineError(null);
      }
    };

    const removedPlaceholders = detectRemovedPlaceholders(
      current,
      trimmedTitle,
      trimmedContent,
    );
    if (removedPlaceholders.length > 0) {
      setPendingPlaceholder({
        warning: {
          action: "update",
          articleNumber: current.number,
          articleTitle: current.title,
          placeholders: removedPlaceholders,
        },
        onConfirm: proceedSave,
      });
      return;
    }

    proceedSave();
  }, [
    agreement.status,
    editingArticleId,
    visibleArticles,
    draftTitle,
    draftContent,
    isTemplateMode,
    sourceVariables,
    autoCloseOnSave,
    onRequestSave,
    tToast,
    tValidation,
  ]);

  const handleRequestDeleteInline = useCallback(
    (article: AgreementArticle) => {
      if (!onRequestDelete) return;
      if (!isAgreementEditable(agreement.status)) {
        toast.error(tToast("signedVersionLocked"));
        return;
      }

      const nextArticles = deleteArticle(visibleArticles, article.id);
      const proceedDelete = () => {
        onRequestDelete({ articleId: article.id, nextArticles });
        if (autoCloseOnSave) {
          setEditingArticleId(null);
          setHighlightedArticleId(null);
          setInlineError(null);
        }
      };

      const placeholders = getArticlePlaceholders(article);
      if (placeholders.length > 0) {
        setPendingPlaceholder({
          warning: {
            action: "delete",
            articleNumber: article.number,
            articleTitle: article.title,
            placeholders,
          },
          onConfirm: proceedDelete,
        });
        return;
      }

      proceedDelete();
    },
    [agreement.status, visibleArticles, autoCloseOnSave, onRequestDelete, tToast],
  );

  const handleApprovePlaceholderWarning = useCallback(() => {
    const pending = pendingPlaceholder;
    setPendingPlaceholder(null);
    pending?.onConfirm();
  }, [pendingPlaceholder]);

  const handleDeclinePlaceholderWarning = useCallback(() => {
    setPendingPlaceholder(null);
  }, []);

  const inlineEditor: InlineArticleEditorControl | undefined = useMemo(() => {
    if (!isAgreementEditable(agreement.status)) return undefined;
    return {
      editingArticleId,
      highlightedArticleId,
      draftTitle,
      draftContent,
      inlineError,
      canResetArticle,
      onSelectArticle: handleSelectArticleToEdit,
      onDraftChange: handleDraftChange,
      onSaveInline: handleRequestSaveInline,
      onCancelInline: handleCancelInlineEdit,
      onResetStandard: handleResetInlineArticle,
      onDeleteInline: onRequestDelete ? handleRequestDeleteInline : undefined,
    };
  }, [
    agreement.status,
    editingArticleId,
    highlightedArticleId,
    draftTitle,
    draftContent,
    inlineError,
    canResetArticle,
    handleSelectArticleToEdit,
    handleDraftChange,
    handleRequestSaveInline,
    handleCancelInlineEdit,
    handleResetInlineArticle,
    onRequestDelete,
    handleRequestDeleteInline,
  ]);

  return {
    sourceVariables,
    isArticlePickerOpen,
    setIsArticlePickerOpen,
    inlineEditor,
    placeholderWarning: pendingPlaceholder?.warning ?? null,
    handleApprovePlaceholderWarning,
    handleDeclinePlaceholderWarning,
    handleSelectArticleToEdit,
    handleSelectArticleByNumber,
    clearInlineEditing: handleCancelInlineEdit,
  };
}
