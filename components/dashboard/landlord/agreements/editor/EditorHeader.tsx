import { ArrowLeft, Eye, Save } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AgreementLanguage } from "@/types/agreement.types";
import type { AgreementEditorMode } from "./EditorFooter";

interface Props {
  mode?: AgreementEditorMode;
  titleOverride?: string;
  referenceNumber: string;
  hasUnsavedChanges: boolean;
  language: AgreementLanguage;
  onLanguageToggle: (lang: AgreementLanguage) => void;
  onNavigateToPreview: () => void;
  onNavigateBack: () => void;
  onSave: () => void;
  backButtonLabel?: string;
}

export function EditorHeader({
  mode = "agreement",
  titleOverride,
  referenceNumber,
  hasUnsavedChanges,
  language,
  onLanguageToggle,
  onNavigateToPreview,
  onNavigateBack,
  onSave,
  backButtonLabel,
}: Props) {
  const t = useTranslations("landlord.agreements.editor");
  const isOnboarding = mode === "onboarding";
  const isTemplate = mode === "template";

  return (
    <div className="flex flex-col gap-3 border-b border-line pb-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">
        {!isOnboarding && (
          <>
            <button
              type="button"
              onClick={onNavigateBack}
              className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-medium text-faint transition-colors hover:text-ink"
            >
              <ArrowLeft className="size-3.5" />
              <span>{backButtonLabel || t("backToAgreement")}</span>
            </button>
            <span className="text-[12.5px] text-faint">&middot;</span>
          </>
        )}
        <h1 className="text-sm font-semibold text-ink sm:text-[15px]">
          {titleOverride || (isTemplate ? t("editTemplate") : t("editAgreement"))}
        </h1>
        {!isOnboarding && !isTemplate && (
          <span className="font-mono text-[12.5px] text-faint">({referenceNumber})</span>
        )}
        {hasUnsavedChanges && !isOnboarding && (
          <span className="text-[12.5px] font-medium text-amber-700">&middot; {t("unsavedChanges")}</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center border border-line bg-surface p-0.5">
          {(["en", "rw"] as AgreementLanguage[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onLanguageToggle(lang)}
              className={`cursor-pointer px-3 py-1 text-[12.5px] font-medium transition-colors ${
                language === lang ? "bg-white text-ink shadow-xs" : "text-faint hover:text-ink"
              }`}
            >
              {lang === "en" ? "English" : "Kinyarwanda"}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onNavigateToPreview}
          className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 border border-line bg-white px-3 text-[12.5px] font-medium text-ink transition-colors hover:bg-surface"
        >
          <Eye className="size-3.5 text-faint" />
          <span>{t("preview")}</span>
        </button>

        {!isOnboarding && (
          <Button
            type="button"
            onClick={onSave}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-none bg-ink px-3.5 text-[12.5px] font-medium text-white transition-colors hover:bg-black"
          >
            <Save className="size-3.5" />
            <span>{isTemplate ? t("saveTemplate") : t("saveChanges")}</span>
          </Button>
        )}
      </div>
    </div>
  );
}
