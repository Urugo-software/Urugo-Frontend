"use client";

import { useCallback, useMemo } from "react";
import { AlertTriangle, FileText } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  findUnresolvedPlaceholders,
  getAgreementVariables,
  getApplicableStandardDefinitions,
  getMissingRequiredAgreementFields,
  renumberArticles,
  resolveAgreementArticles,
} from "@/utils/agreement-utils";
import { CANONICAL_18_ARTICLES } from "@/data/agreement-templates";
import type { AppLocale } from "@/i18n/config";
import { Agreement, SavedAgreementTemplate } from "@/types/agreement.types";
import { useAgreementEditor } from "@/hooks/useAgreementEditor";
import { useInlineArticleEditor } from "@/hooks/useInlineArticleEditor";
import { Button } from "@/components/ui/button";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { EditorHeader } from "./EditorHeader";
import { EditorSystemMetadataCard } from "./EditorSystemMetadataCard";
import { EditorValidationAlert } from "./EditorValidationAlert";
import { EditorToolbar } from "./EditorToolbar";
import { ArticleEditorCard } from "./ArticleEditorCard";
import { EditorFooter, type AgreementEditorMode } from "./EditorFooter";
import { EditorPreviewPane } from "./EditorPreviewPane";
import { EditorConfirmModals } from "./EditorConfirmModals";
import { AddArticleModal } from "./AddArticleModal";
import { RestoreArticlesModal } from "./RestoreArticlesModal";
import { EditorResetConfirmModal } from "./EditorResetConfirmModal";
import { SelectTemplateModal } from "./SelectTemplateModal";
import { AgreementChangeReviewModal } from "./AgreementChangeReviewModal";
import { PlaceholderWarningModal } from "./PlaceholderWarningModal";

interface Props {
  initialAgreement: Agreement;
  mode?: AgreementEditorMode;
  editorTitle?: string;
  savedTemplates?: SavedAgreementTemplate[];
  isSaving?: boolean;
  onEditTenancy?: () => void;
  onConfirmAgreement?: (finalAgreement: Agreement) => void;
  onSaveAgreement?: (agreement: Agreement) => void;
  onBackToTenancy?: () => void;
  onNextStep?: (finalAgreement: Agreement) => void;
  onSendForReview?: (finalAgreement: Agreement) => void;
}

export function AgreementEditor({
  initialAgreement,
  mode = "agreement",
  editorTitle,
  savedTemplates,
  isSaving = false,
  onEditTenancy,
  onConfirmAgreement,
  onSaveAgreement,
  onBackToTenancy,
  onNextStep,
  onSendForReview,
}: Props) {
  const t = useTranslations("landlord.agreements.editor");
  const locale = useLocale() as AppLocale;
  const {
    agreement,
    articles,
    language,
    hasUnsavedChanges,
    expandedArticleId,
    deletedStandardDefs,
    validation,
    articleChanges,
    savedLanguage,
    hasReviewLanguageChange,
    isReviewOpen,
    reviewAction,
    showValidation,
    isAddModalOpen,
    isRestoreModalOpen,
    isConfirmResetOpen,
    isTemplateModalOpen,
    pendingLanguage,
    pendingNavigation,
    isPreviewMode,
    handleOpenPreview,
    handleClosePreview,
    setIsAddModalOpen,
    setIsRestoreModalOpen,
    setIsConfirmResetOpen,
    setIsTemplateModalOpen,
    cancelLanguageSwitch,
    confirmLanguageSwitch,
    cancelNavigateAway,
    confirmNavigateAway,
    draggedArticleId,
    draggedArticleIndex,
    dragOverArticleId,
    handleArticleDragStart,
    handleArticleDragOver,
    handleArticleDragLeave,
    handleArticleDrop,
    handleArticleDragEnd,
    handleToggleExpand,
    handleUpdateArticle,
    handleMoveUp,
    handleMoveDown,
    handleDeleteArticle,
    commitDeleteArticle,
    placeholderWarning,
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
    setShowValidation,
  } = useAgreementEditor(initialAgreement, {
    mode,
    onSend: onConfirmAgreement,
    onSave: onSaveAgreement,
    onBack: onBackToTenancy,
  });

  const isTemplateMode = mode === "template";

  const localizedValidation = useMemo(() => {
    const errors: string[] = [];
    const warnings: string[] = [];
    const variables = isTemplateMode
      ? {}
      : getAgreementVariables(agreement, language);

    if (!isTemplateMode) {
      getMissingRequiredAgreementFields(agreement).forEach((field) => {
        errors.push(t("validation.missingRequiredInfo", { field }));
      });
    }

    if (articles.length === 0) {
      errors.push(t("validation.atLeastOneArticle"));
    }

    articles.forEach((art) => {
      if (!art.title.trim()) {
        errors.push(t("validation.missingTitle", { number: art.number }));
      }
      if (!art.content.trim()) {
        errors.push(t("validation.emptyContent", { number: art.number }));
      }
      if (!isTemplateMode) {
        const unresolved = Array.from(
          new Set([
            ...findUnresolvedPlaceholders(art.title, variables),
            ...findUnresolvedPlaceholders(art.content, variables),
          ]),
        );
        if (unresolved.length > 0) {
          errors.push(
            t("validation.unresolvedPlaceholders", {
              number: art.number,
              placeholders: unresolved.join(", "),
            }),
          );
        }
      }
    });

    const presentStandardNums = new Set(
      articles.map((a) => a.standardNumber).filter(Boolean),
    );
    const recommendedDefs = isTemplateMode
      ? CANONICAL_18_ARTICLES.filter(
          (d) => (d.condition ?? "always") === "always" && d.isMandatory,
        )
      : getApplicableStandardDefinitions(agreement).filter((d) => d.isMandatory);

    recommendedDefs.forEach((def) => {
      if (!presentStandardNums.has(def.standardNumber)) {
        const title = locale === "rw" ? def.titleRw : def.titleEn;
        warnings.push(
          t("validation.recommendedClause", {
            number: def.standardNumber,
            title,
          }),
        );
      }
    });

    return { errors, warnings };
  }, [isTemplateMode, agreement, articles, language, locale, t]);

  const previewWorkingAgreement = useMemo<Agreement>(
    () => ({
      ...agreement,
      articles,
      language,
    }),
    [agreement, articles, language],
  );
  const previewVisibleArticles = useMemo(
    () =>
      isTemplateMode
        ? renumberArticles(articles)
        : resolveAgreementArticles(previewWorkingAgreement, articles),
    [isTemplateMode, previewWorkingAgreement, articles],
  );

  const handleSaveInlineFromPreview = useCallback(
    ({
      articleId,
      updates,
    }: {
      articleId: string;
      updates: { title: string; content: string };
    }) => {
      handleUpdateArticle(articleId, updates);
    },
    [handleUpdateArticle],
  );

  const handleDeleteInlineFromPreview = useCallback(
    ({ articleId }: { articleId: string }) => {
      commitDeleteArticle(articleId);
    },
    [commitDeleteArticle],
  );

  const {
    isArticlePickerOpen: isPreviewPickerOpen,
    setIsArticlePickerOpen: setIsPreviewPickerOpen,
    inlineEditor: previewInlineEditor,
    placeholderWarning: previewPlaceholderWarning,
    handleApprovePlaceholderWarning: handleApprovePreviewPlaceholderWarning,
    handleDeclinePlaceholderWarning: handleDeclinePreviewPlaceholderWarning,
    handleSelectArticleToEdit: handleSelectPreviewArticleToEdit,
  } = useInlineArticleEditor({
    agreement: previewWorkingAgreement,
    visibleArticles: previewVisibleArticles,
    activeLanguage: language,
    isTemplateMode,
    autoCloseOnSave: true,
    onRequestSave: handleSaveInlineFromPreview,
    onRequestDelete: handleDeleteInlineFromPreview,
  });

  const reviewModal = (
    <AgreementChangeReviewModal
      isOpen={isReviewOpen}
      referenceNumber={agreement.referenceNumber}
      action={reviewAction ?? "save"}
      changes={articleChanges}
      languageChanged={hasReviewLanguageChange}
      previousLanguage={savedLanguage}
      currentLanguage={language}
      onClose={handleCancelReview}
      onConfirm={handleConfirmReview}
    />
  );

  const handleProceedOnboarding = useCallback(
    (callback?: (finalAgreement: Agreement) => void) => {
      if (!callback) return;
      if (!validation.isValid) {
        setShowValidation(true);
        return;
      }
      callback(previewWorkingAgreement);
    },
    [validation.isValid, setShowValidation, previewWorkingAgreement],
  );

  if (isPreviewMode) {
    return (
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
        <EditorPreviewPane
          mode={mode}
          agreement={previewWorkingAgreement}
          visibleArticles={previewVisibleArticles}
          language={language}
          isArticlePickerOpen={isPreviewPickerOpen}
          inlineEditor={previewInlineEditor}
          onClosePreview={handleClosePreview}
          onLanguageToggle={handleLanguageToggle}
          onArticlePickerOpenChange={setIsPreviewPickerOpen}
          onSelectArticleToEdit={handleSelectPreviewArticleToEdit}
          onPrimaryAction={
            mode === "template"
              ? handleSaveDraft
              : mode === "onboarding" && onNextStep
                ? () => handleProceedOnboarding(onNextStep)
                : handleSendToRenter
          }
        />
        <PlaceholderWarningModal
          warning={previewPlaceholderWarning ?? placeholderWarning}
          onApprove={
            previewPlaceholderWarning
              ? handleApprovePreviewPlaceholderWarning
              : handleApprovePlaceholderWarning
          }
          onDecline={
            previewPlaceholderWarning
              ? handleDeclinePreviewPlaceholderWarning
              : handleDeclinePlaceholderWarning
          }
        />
        {reviewModal}
      </div>
    );
  }

  const isEmbedded = mode === "onboarding";

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white">
      <div className={isEmbedded ? "space-y-5 text-[12.5px]" : "min-h-0 flex-1 overflow-y-auto px-4 py-6 pb-24 sm:px-8 sm:py-8 md:px-12 md:py-10 lg:px-16"}>
        <div className={isEmbedded ? "space-y-5" : "mx-auto max-w-7xl space-y-5 text-[12.5px]"}>
          <EditorHeader
            mode={mode}
            titleOverride={editorTitle}
            referenceNumber={agreement.referenceNumber}
            hasUnsavedChanges={hasUnsavedChanges}
            language={language}
            onLanguageToggle={handleLanguageToggle}
            onNavigateToPreview={handleOpenPreview}
            onNavigateBack={() =>
              handleNavigateAway(
                mode === "template" ? "/landlord/agreements" : `/landlord/agreements/${agreement.id}`,
                Boolean(onBackToTenancy),
              )
            }
            onSave={handleSaveDraft}
            backButtonLabel={
              mode === "template"
                ? t("backToTemplates")
                : onBackToTenancy
                  ? t("backToLanguageSelection")
                  : t("backToAgreement")
            }
          />

          {mode === "agreement" && (
            <EditorSystemMetadataCard
              agreement={agreement}
              onEditTenancy={onEditTenancy}
            />
          )}

          {agreement.status === "Changes Requested" &&
            agreement.changeRequests &&
            agreement.changeRequests.length > 0 && (
              <div className="space-y-2 border border-amber-300 bg-amber-50/60 p-4 text-[12.5px]">
                <div className="flex items-center gap-2 font-semibold text-amber-950">
                  <AlertTriangle className="size-4 shrink-0 text-amber-700" />
                  <span>
                    {t("changeRequestSummary", {
                      count: agreement.changeRequests.length,
                    })}
                  </span>
                </div>
                <ul className="space-y-1.5 pl-6 text-amber-950/90">
                  {agreement.changeRequests.map((cr) => (
                    <li key={cr.id} className="list-disc">
                      <strong>
                        {t("articleRef", {
                          number: cr.articleNumber,
                          title: cr.articleTitle,
                        })}
                      </strong>{" "}
                      {cr.requestedChange}
                    </li>
                  ))}
                </ul>
              </div>
            )}

          <EditorValidationAlert
            errors={showValidation ? localizedValidation.errors : []}
            warnings={localizedValidation.warnings}
          />

          <EditorToolbar
            totalArticles={articles.length}
            omittedCount={deletedStandardDefs.length}
            onOpenAddModal={() => setIsAddModalOpen(true)}
            onOpenRestoreModal={() => setIsRestoreModalOpen(true)}
            onOpenResetConfirm={() => setIsConfirmResetOpen(true)}
            onOpenTemplateModal={mode === "onboarding" ? undefined : () => setIsTemplateModalOpen(true)}
          />

          {articles.length > 0 && (
            <p className="sr-only">{t("keyboardReorderHint")}</p>
          )}

          {articles.length === 0 ? (
            <EmptyStateBox
              icon={FileText}
              title={t("emptyArticlesTitle")}
              description={t("emptyArticlesDescription")}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button
                    type="button"
                    onClick={handleSelectStandard}
                    className="h-9 cursor-pointer rounded-none bg-ink px-4 text-xs font-semibold text-white hover:bg-black"
                  >
                    {t("loadStandardClauses")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsAddModalOpen(true)}
                    className="h-9 cursor-pointer rounded-none border-line px-4 text-xs"
                  >
                    {t("addCustomArticle")}
                  </Button>
                </div>
              }
            />
          ) : (
            <div className="space-y-2">
              {articles.map((art, index) => (
                <ArticleEditorCard
                  key={art.id}
                  article={art}
                  index={index}
                  totalArticles={articles.length}
                  isExpanded={expandedArticleId === art.id}
                  onToggleExpand={() => handleToggleExpand(art.id)}
                  onUpdate={handleUpdateArticle}
                  onMoveUp={handleMoveUp}
                  onMoveDown={handleMoveDown}
                  onDelete={handleDeleteArticle}
                  language={language}
                  draggedArticleId={draggedArticleId}
                  draggedArticleIndex={draggedArticleIndex}
                  dragOverArticleId={dragOverArticleId}
                  onArticleDragStart={handleArticleDragStart}
                  onArticleDragOver={handleArticleDragOver}
                  onArticleDragLeave={handleArticleDragLeave}
                  onArticleDrop={handleArticleDrop}
                  onArticleDragEnd={handleArticleDragEnd}
                />
              ))}
            </div>
          )}

          <AddArticleModal
            isOpen={isAddModalOpen}
            totalArticles={articles.length}
            onClose={() => setIsAddModalOpen(false)}
            onAdd={handleAddCustomArticle}
          />

          <RestoreArticlesModal
            isOpen={isRestoreModalOpen}
            deletedArticles={deletedStandardDefs}
            language={language}
            onClose={() => setIsRestoreModalOpen(false)}
            onRestore={handleRestoreStandardArticle}
            onRestoreAll={handleRestoreAll}
          />

          <EditorResetConfirmModal
            isOpen={isConfirmResetOpen}
            language={language}
            onClose={() => setIsConfirmResetOpen(false)}
            onConfirm={handleResetEntireAgreement}
          />

          <SelectTemplateModal
            isOpen={isTemplateModalOpen}
            language={language}
            savedTemplates={savedTemplates}
            onClose={() => setIsTemplateModalOpen(false)}
            onSelectTemplate={handleSelectTemplate}
            onSelectStandard={handleSelectStandard}
          />

          <PlaceholderWarningModal
            warning={placeholderWarning}
            onApprove={handleApprovePlaceholderWarning}
            onDecline={handleDeclinePlaceholderWarning}
          />

          {reviewModal}

          <EditorConfirmModals
            pendingLanguage={pendingLanguage}
            pendingNavigation={pendingNavigation}
            onCancelLanguageSwitch={cancelLanguageSwitch}
            onConfirmLanguageSwitch={confirmLanguageSwitch}
            onCancelNavigateAway={cancelNavigateAway}
            onConfirmNavigateAway={confirmNavigateAway}
          />
        </div>
      </div>

      <EditorFooter
        mode={mode}
        isSaving={isSaving}
        onSave={handleSaveDraft}
        onSendToRenter={handleSendToRenter}
        onBack={onBackToTenancy}
        onNextStep={onNextStep ? () => handleProceedOnboarding(onNextStep) : undefined}
        onSendForReview={onSendForReview ? () => handleProceedOnboarding(onSendForReview) : undefined}
      />
    </div>
  );
}
