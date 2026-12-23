import { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { mapTemplateDtoToSavedTemplate } from "@/api/agreement-templates.api";
import { AgreementEditor } from "@/components/dashboard/landlord/agreements/editor/AgreementEditor";
import { LandlordSignModal } from "@/components/dashboard/landlord/agreements/preview/LandlordSignModal";
import { useAgreementTemplates } from "@/hooks/query/agreement-templates.hooks";
import type { LeaseAgreementDto } from "@/lib/api/lease-agreements.api";
import type { Agreement, SavedAgreementTemplate } from "@/types/agreement.types";
import { OnboardingAgreementWaitingPanel } from "./OnboardingAgreementWaitingPanel";

interface OnboardingAgreementStepProps {
  agreementDraft: Agreement;
  persistedAgreement: LeaseAgreementDto | null;
  selectedTemplate: SavedAgreementTemplate | null;
  isSending: boolean;
  isRefreshing: boolean;
  isResending: boolean;
  actionError: string | null;
  onSelectTemplate: (template: SavedAgreementTemplate | null) => void;
  onBack: () => void;
  onConfirmAndSend: (finalAgreement: Agreement) => Promise<void>;
  onRefreshAgreement: () => void;
  onResendInvitation: () => void;
  onContinueToConfirm: () => void;
}

export function OnboardingAgreementStep({
  agreementDraft,
  persistedAgreement,
  selectedTemplate,
  isSending,
  isRefreshing,
  isResending,
  actionError,
  onSelectTemplate,
  onBack,
  onConfirmAndSend,
  onRefreshAgreement,
  onResendInvitation,
  onContinueToConfirm,
}: OnboardingAgreementStepProps) {
  const t = useTranslations("landlord.renters.onboarding.agreementStep");
  const templatesQuery = useAgreementTemplates();
  const [pendingAgreement, setPendingAgreement] = useState<Agreement | null>(null);

  const savedTemplates = useMemo(
    () => (templatesQuery.data ?? []).map(mapTemplateDtoToSavedTemplate),
    [templatesQuery.data],
  );

  if (persistedAgreement && persistedAgreement.status !== "DRAFT") {
    return (
      <div className="space-y-5 text-xs">
        <div className="space-y-1">
          <h2 className="text-lg font-bold tracking-tight text-ink sm:text-xl">{t("title")}</h2>
          <p className="text-sm text-body">{t("subtitle")}</p>
        </div>
        <OnboardingAgreementWaitingPanel
          agreement={persistedAgreement}
          isRefreshing={isRefreshing}
          isResending={isResending}
          error={actionError}
          onRefresh={onRefreshAgreement}
          onResend={onResendInvitation}
          onContinueToConfirm={onContinueToConfirm}
        />
      </div>
    );
  }

  const editorKey = `${selectedTemplate?.id ?? "standard"}-${agreementDraft.language}`;
  const handleConfirm = async () => {
    if (!pendingAgreement) return;
    await onConfirmAndSend(pendingAgreement);
    setPendingAgreement(null);
  };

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
        <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-faint">
          <Bookmark aria-hidden="true" className="size-3.5" />
          <span>{t("templatePickerLabel")}</span>
        </span>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={selectedTemplate === null} onClick={() => onSelectTemplate(null)} className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${selectedTemplate === null ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink/40"}`}>
            {selectedTemplate === null && <Check aria-hidden="true" className="size-3" />}
            <span>{t("standardTemplate")}</span>
          </button>
          {savedTemplates.map((tpl) => (
            <button key={tpl.id} type="button" aria-pressed={selectedTemplate?.id === tpl.id} onClick={() => onSelectTemplate(tpl)} className={`inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${selectedTemplate?.id === tpl.id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink/40"}`}>
              {selectedTemplate?.id === tpl.id && <Check aria-hidden="true" className="size-3" />}
              <span>{tpl.name}</span>
              <span className="font-mono text-[10.5px] uppercase opacity-75">({tpl.language})</span>
            </button>
          ))}
        </div>
      </div>

      {actionError && <p role="alert" className="border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">{actionError}</p>}

      <AgreementEditor key={editorKey} initialAgreement={agreementDraft} mode="onboarding" savedTemplates={savedTemplates} isSaving={isSending} onBackToTenancy={onBack} onNextStep={(agr) => setPendingAgreement(agr)} onSendForReview={(agr) => setPendingAgreement(agr)} />

      <LandlordSignModal agreement={pendingAgreement ?? agreementDraft} isOpen={pendingAgreement !== null} isSubmitting={isSending} onClose={() => setPendingAgreement(null)} onConfirmAndSend={() => void handleConfirm()} />
    </div>
  );
}
