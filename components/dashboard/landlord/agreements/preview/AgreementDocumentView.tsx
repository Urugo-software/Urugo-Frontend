"use client";

import { useMemo } from "react";
import { Info } from "lucide-react";
import { Agreement, AgreementLanguage } from "@/types/agreement.types";
import {
  getAgreementVariables,
  renumberArticles,
  resolveAgreementArticles,
  translateArticlesForDisplay,
} from "@/utils/agreement-utils";
import {
  buildTemplatePreviewAgreement,
  buildTemplatePreviewVariables,
  detectTemplateClauseFeatures,
} from "@/utils/agreement-template-preview";
import type { InlineArticleEditorControl } from "./document/DocumentArticleItem";
import { DocumentLanguageToolbar } from "./document/DocumentLanguageToolbar";
import { DocumentHeader } from "./document/DocumentHeader";
import { DocumentPartiesSection } from "./document/DocumentPartiesSection";
import { DocumentPropertySection } from "./document/DocumentPropertySection";
import { DocumentFinancialSchedule } from "./document/DocumentFinancialSchedule";
import { DocumentArticlesSection } from "./document/DocumentArticlesSection";
import { DocumentSignaturesSection } from "./document/DocumentSignaturesSection";
import { DocumentFooterSeal } from "./document/DocumentFooterSeal";

interface Props {
  agreement: Agreement;
  displayLanguage: AgreementLanguage;
  onLanguageChange?: (lang: AgreementLanguage) => void;
  hideToolbar?: boolean;
  isTemplatePreview?: boolean;
  inlineEditor?: InlineArticleEditorControl;
}

export function AgreementDocumentView({
  agreement,
  displayLanguage,
  onLanguageChange,
  hideToolbar = false,
  isTemplatePreview = false,
  inlineEditor,
}: Props) {
  const isKinyarwanda = displayLanguage === "rw";
  const displayAgreement = useMemo(
    () =>
      isTemplatePreview
        ? buildTemplatePreviewAgreement(agreement, displayLanguage)
        : agreement,
    [agreement, displayLanguage, isTemplatePreview],
  );
  const displayedArticles = useMemo(() => {
    const resolved = isTemplatePreview
      ? renumberArticles(agreement.articles)
      : resolveAgreementArticles(agreement, agreement.articles);
    return translateArticlesForDisplay(resolved, displayLanguage, agreement.language);
  }, [agreement, displayLanguage, isTemplatePreview]);
  const variables = useMemo(
    () =>
      isTemplatePreview
        ? buildTemplatePreviewVariables(displayedArticles, displayLanguage)
        : getAgreementVariables(agreement, displayLanguage),
    [agreement, displayedArticles, displayLanguage, isTemplatePreview],
  );
  const templateFeatures = useMemo(
    () => (isTemplatePreview ? detectTemplateClauseFeatures(displayedArticles) : undefined),
    [displayedArticles, isTemplatePreview],
  );

  return (
    <div className="space-y-4">
      {!hideToolbar && (
        <DocumentLanguageToolbar
          displayLanguage={displayLanguage}
          articlesCount={displayedArticles.length}
          onLanguageChange={onLanguageChange}
        />
      )}

      {isTemplatePreview && (
        <div role="note" className="flex items-start gap-2.5 border border-line bg-surface/60 px-4 py-3 text-xs text-body print:hidden">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ink" />
          <p className="leading-relaxed">
            {isKinyarwanda
              ? "Iyi ni incamake y'icyitegererezo cy'amasezerano. Amakuru ari mu dukubo azasimburwa mu buryo bwikora n'amakuru nyayo ya nyir'inzu, umukode, inzu, n'ubukode igihe utegura amasezerano nyayo."
              : "Reusable template preview. Bracketed labels represent dynamic fields that will automatically resolve from actual landlord, renter, property, unit, and lease terms when generating a tenancy agreement."}
          </p>
        </div>
      )}

      <div className="agreement-printable-canvas border border-zinc-200/80 bg-zinc-100/60 p-3 sm:p-8 lg:p-10 print:block print:w-full print:border-none print:bg-white print:p-0">
        <article className="agreement-printable-document font-contract relative mx-auto max-w-[816px] border border-zinc-300/80 bg-white p-7 text-ink shadow-md sm:p-12 md:p-16 print:m-0 print:block print:w-full print:max-w-none print:border-none print:p-0 print:shadow-none">
          <DocumentHeader version={displayAgreement.version} referenceNumber={displayAgreement.referenceNumber} updatedAt={displayAgreement.updatedAt} isKinyarwanda={isKinyarwanda} />
          <DocumentPartiesSection landlord={displayAgreement.landlord} renter={displayAgreement.renter} updatedAt={displayAgreement.updatedAt} isKinyarwanda={isKinyarwanda} />
          <DocumentPropertySection property={displayAgreement.property} isKinyarwanda={isKinyarwanda} />
          <DocumentFinancialSchedule
            financials={displayAgreement.financials}
            utilities={displayAgreement.utilities}
            tenancyStartDate={displayAgreement.tenancyStartDate}
            tenancyEndDate={displayAgreement.tenancyEndDate}
            tenancyDurationMonths={displayAgreement.tenancyDurationMonths}
            commencementStatus={displayAgreement.commencementStatus}
            firstPaymentConfirmedAt={displayAgreement.firstPaymentConfirmedAt}
            isKinyarwanda={isKinyarwanda}
            isTemplatePreview={isTemplatePreview}
            templateFeatures={templateFeatures}
          />
          <DocumentArticlesSection articles={displayedArticles} variables={variables} isKinyarwanda={isKinyarwanda} inlineEditor={inlineEditor} />
          <DocumentSignaturesSection landlord={displayAgreement.landlord} renter={displayAgreement.renter} landlordSignature={displayAgreement.landlordSignature} renterSignature={displayAgreement.renterSignature} isKinyarwanda={isKinyarwanda} />
          <DocumentFooterSeal agreementId={displayAgreement.id} referenceNumber={displayAgreement.referenceNumber} version={displayAgreement.version} isKinyarwanda={isKinyarwanda} />
        </article>
      </div>
    </div>
  );
}
