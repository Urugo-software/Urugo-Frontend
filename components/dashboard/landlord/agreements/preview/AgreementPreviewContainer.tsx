"use client";

import { useTranslations } from "next-intl";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import { useAgreementPreview } from "@/hooks/useAgreementPreview";
import type { Agreement } from "@/types/agreement.types";
import { AgreementChangeReviewModal } from "../editor/AgreementChangeReviewModal";
import { EditorValidationAlert } from "../editor/EditorValidationAlert";
import { PlaceholderWarningModal } from "../editor/PlaceholderWarningModal";
import { AgreementDetailsSidebar } from "./AgreementDetailsSidebar";
import { AgreementDocumentView } from "./AgreementDocumentView";
import { AgreementPreviewHeader } from "./AgreementPreviewHeader";
import { LandlordSignModal } from "./LandlordSignModal";
import { RenterChangeRequestBanner } from "./RenterChangeRequestBanner";

interface Props {
  initialAgreement: Agreement;
  leaseId?: string;
  leaseStatus?: string;
}

export function AgreementPreviewContainer({ initialAgreement, leaseId, leaseStatus }: Props) {
  const t = useTranslations("landlord.agreements.preview.cancelModal");
  const tStatuses = useTranslations("landlord.agreements.statuses");
  const preview = useAgreementPreview(initialAgreement, { leaseId, leaseStatus });
  const { agreement, inlineEditor } = preview;

  return (
    <div className="space-y-6">
      <AgreementPreviewHeader
        agreement={agreement}
        activeLanguage={preview.activeLanguage}
        onLanguageChange={preview.setActiveLanguage}
        onOpenArticlePicker={() => preview.setIsArticlePickerOpen(true)}
        onSendDraft={preview.handleSendDraft}
        onResendInvitation={() => void preview.handleResendInvitation()}
        isResending={preview.isResending}
        onCancelAgreement={preview.canCancelPendingLease ? () => preview.setIsCancelConfirmOpen(true) : undefined}
      />

      {preview.showValidationBanner && !preview.validation.isValid && (
        <EditorValidationAlert errors={preview.validation.errors} warnings={[]} />
      )}

      {agreement.status === "Changes Requested" && agreement.changeRequests && agreement.changeRequests.length > 0 && (
        <RenterChangeRequestBanner agreementId={agreement.id} changeRequests={agreement.changeRequests} onEditArticleNumber={preview.handleSelectArticleByNumber} />
      )}

      <div className="flex flex-col items-start gap-8 lg:flex-row print:block">
        <div className="w-full min-w-0 lg:flex-1 print:block print:w-full">
          <AgreementDocumentView agreement={agreement} displayLanguage={preview.activeLanguage} onLanguageChange={preview.setActiveLanguage} inlineEditor={inlineEditor} />
        </div>
        <div className="w-full shrink-0 lg:w-80 xl:w-96 print:hidden">
          <div className="lg:sticky lg:top-4">
            <AgreementDetailsSidebar
              agreement={agreement}
              visibleArticles={preview.visibleArticles}
              isArticlePickerOpen={preview.isArticlePickerOpen}
              onArticlePickerOpenChange={preview.setIsArticlePickerOpen}
              onSelectArticleToEdit={preview.handleSelectArticleToEdit}
              onSendDraft={preview.handleSendDraft}
            />
          </div>
        </div>
      </div>

      <PlaceholderWarningModal warning={preview.placeholderWarning} onApprove={preview.handleApprovePlaceholderWarning} onDecline={preview.handleDeclinePlaceholderWarning} />
      <AgreementChangeReviewModal
        isOpen={preview.pendingReview !== null}
        referenceNumber={agreement.referenceNumber}
        action={preview.pendingReview?.action ?? "save"}
        changes={preview.reviewChanges}
        languageChanged={preview.activeLanguage !== agreement.language}
        previousLanguage={agreement.language}
        currentLanguage={preview.activeLanguage}
        onClose={preview.handleCancelReview}
        onConfirm={() => void preview.handleConfirmReview()}
      />
      <LandlordSignModal
        agreement={agreement}
        isOpen={preview.isConfirmModalOpen}
        isSubmitting={preview.isConfirming}
        onClose={() => preview.setIsConfirmModalOpen(false)}
        onConfirmAndSend={() => void preview.handleConfirmAndSend()}
      />
      <ModalDialog
        open={preview.isCancelConfirmOpen}
        onClose={() => preview.setIsCancelConfirmOpen(false)}
        variant="alert"
        maxWidthClassName="max-w-md"
        title={t("title")}
        description={t("description", { ref: agreement.referenceNumber })}
        footer={
          <>
            <Button type="button" variant="outline" disabled={preview.isCancelling} onClick={() => preview.setIsCancelConfirmOpen(false)} className="h-9 cursor-pointer rounded-none border-line px-4 text-sm">{t("keep")}</Button>
            <Button type="button" disabled={preview.isCancelling} onClick={() => void preview.handleCancelAgreement()} className="h-9 cursor-pointer rounded-none bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700">{t("confirm")}</Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-body">
          {t.rich("body", { status: tStatuses("cancelled"), strong: (chunks) => <strong>{chunks}</strong> })}
        </p>
      </ModalDialog>
    </div>
  );
}
