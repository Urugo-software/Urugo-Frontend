import { useMemo } from "react";
import Link from "next/link";
import { Bookmark, Check, Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { mapTemplateDtoToSavedTemplate } from "@/api/agreement-templates.api";
import { AgreementEditor } from "@/components/dashboard/landlord/agreements/editor/AgreementEditor";
import { useAgreementTemplates } from "@/hooks/query/agreement-templates.hooks";
import type { Agreement, SavedAgreementTemplate } from "@/types/agreement.types";

interface OnboardingAgreementStepProps {
  agreementDraft: Agreement;
  selectedTemplate: SavedAgreementTemplate | null;
  onSelectTemplate: (template: SavedAgreementTemplate | null) => void;
  onBack: () => void;
  onNextStep: (finalAgreement: Agreement) => void;
  onSendForReview: (finalAgreement: Agreement) => void;
}

export function OnboardingAgreementStep({
  agreementDraft,
  selectedTemplate,
  onSelectTemplate,
  onBack,
  onNextStep,
  onSendForReview,
}: OnboardingAgreementStepProps) {
  const t = useTranslations("landlord.renters.onboarding.agreementStep");
  const templatesQuery = useAgreementTemplates();

  const savedTemplates = useMemo(
    () => (templatesQuery.data ?? []).map(mapTemplateDtoToSavedTemplate),
    [templatesQuery.data],
  );

  const editorKey = `${selectedTemplate?.id ?? "standard"}-${agreementDraft.language}`;

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-bold tracking-tight text-ink sm:text-xl">{t("title")}</h2>
          <p className="text-sm text-body">{t("subtitle")}</p>
        </div>
        <Link href="/landlord/agreements" className="text-xs font-semibold text-ink underline hover:text-black">
          {t("manageTemplates")}
        </Link>
      </div>

      <div className="space-y-2.5 border border-line bg-surface/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-faint">
            <Bookmark aria-hidden="true" className="size-3.5" />
            <span>{t("templatePickerLabel")}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-900">
            <Info aria-hidden="true" className="size-3.5 shrink-0 text-amber-700" />
            <span>{t("risaNotice")}</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={selectedTemplate === null}
            onClick={() => onSelectTemplate(null)}
            className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedTemplate === null
                ? "border-ink bg-ink text-white"
                : "border-line bg-white text-ink hover:border-ink/40"
            }`}
          >
            {selectedTemplate === null && <Check aria-hidden="true" className="size-3" />}
            <span>{t("standardTemplate")}</span>
          </button>

          {savedTemplates.map((tpl) => {
            const active = selectedTemplate?.id === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectTemplate(tpl)}
                className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink/40"
                }`}
              >
                {active && <Check aria-hidden="true" className="size-3" />}
                <span>{tpl.name}</span>
                <span className="font-mono text-[10.5px] uppercase opacity-75">({tpl.language})</span>
              </button>
            );
          })}
        </div>
      </div>

      <AgreementEditor
        key={editorKey}
        initialAgreement={agreementDraft}
        mode="onboarding"
        editorTitle={selectedTemplate ? selectedTemplate.name : t("standardTemplate")}
        savedTemplates={savedTemplates}
        onBackToTenancy={onBack}
        onNextStep={onNextStep}
        onSendForReview={onSendForReview}
      />
    </div>
  );
}
