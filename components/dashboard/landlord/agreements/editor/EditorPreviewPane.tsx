import { ArrowLeft, Printer, Save, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { AgreementDocumentView } from "@/components/dashboard/landlord/agreements/preview/AgreementDocumentView";
import { AgreementDetailsSidebar } from "@/components/dashboard/landlord/agreements/preview/AgreementDetailsSidebar";
import type { InlineArticleEditorControl } from "@/components/dashboard/landlord/agreements/preview/document/DocumentArticleItem";
import type { Agreement, AgreementArticle, AgreementLanguage } from "@/types/agreement.types";
import type { AgreementEditorMode } from "./EditorFooter";

interface EditorPreviewPaneProps {
  mode: AgreementEditorMode;
  agreement: Agreement;
  visibleArticles: AgreementArticle[];
  language: AgreementLanguage;
  isArticlePickerOpen: boolean;
  inlineEditor?: InlineArticleEditorControl;
  onClosePreview: () => void;
  onLanguageToggle: (lang: AgreementLanguage) => void;
  onArticlePickerOpenChange: (open: boolean) => void;
  onSelectArticleToEdit: (articleId: string) => void;
  onPrimaryAction: () => void;
}

export function EditorPreviewPane({
  mode,
  agreement,
  visibleArticles,
  language,
  isArticlePickerOpen,
  inlineEditor,
  onClosePreview,
  onLanguageToggle,
  onArticlePickerOpenChange,
  onSelectArticleToEdit,
  onPrimaryAction,
}: EditorPreviewPaneProps) {
  const t = useTranslations("landlord.agreements.editor");

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 pb-24 sm:px-8 sm:py-8 md:px-12 md:py-10 lg:px-16 print:overflow-visible print:p-0">
      <div className="mx-auto max-w-7xl space-y-6 text-[12.5px] print:space-y-0">
        <div className="flex flex-col gap-4 border-b border-line pb-4 pt-1 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button type="button" variant="outline" onClick={onClosePreview} className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-none border border-line bg-white px-3 text-[12.5px] font-semibold text-ink hover:bg-surface">
              <ArrowLeft className="size-3.5" />
              <span>{t("backToEditor")}</span>
            </Button>
            <span className="text-faint">&middot;</span>
            <span className="text-sm font-semibold text-ink sm:text-[15px]">{t("agreementPreview")}</span>
            <span className="font-mono text-xs text-faint">({agreement.referenceNumber})</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center border border-line bg-surface p-0.5">
              {(["en", "rw"] as AgreementLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onLanguageToggle(lang)}
                  className={`cursor-pointer px-3 py-1 text-[12.5px] font-medium transition-colors ${
                    language === lang ? "bg-white font-semibold text-ink shadow-xs" : "text-faint hover:text-ink"
                  }`}
                >
                  {lang === "en" ? "English" : "Kinyarwanda"}
                </button>
              ))}
            </div>
            <Button type="button" variant="outline" onClick={() => window.print()} className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-none border border-line bg-white px-3 text-[12.5px] font-medium text-ink hover:bg-surface">
              <Printer className="size-3.5 text-faint" />
              <span>{t("printPdf")}</span>
            </Button>
            <Button type="button" onClick={onPrimaryAction} className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-none bg-ink px-4 text-[12.5px] font-semibold text-white hover:bg-black">
              {mode === "template" ? <Save className="size-3.5" /> : <Send className="size-3.5" />}
              <span>
                {mode === "template"
                  ? t("saveChanges")
                  : mode === "onboarding"
                    ? t("nextStep")
                    : t("sendToRenter")}
              </span>
            </Button>
          </div>
        </div>

        <div className="flex flex-col items-start gap-8 lg:flex-row print:block">
          <div className="w-full min-w-0 lg:flex-1 print:block print:w-full">
            <AgreementDocumentView
              agreement={agreement}
              displayLanguage={language}
              onLanguageChange={onLanguageToggle}
              hideToolbar
              isTemplatePreview={mode === "template"}
              inlineEditor={inlineEditor}
            />
          </div>
          {mode !== "template" && (
            <div className="w-full shrink-0 lg:w-80 xl:w-96 print:hidden">
              <div className="lg:sticky lg:top-4">
                <AgreementDetailsSidebar
                  agreement={agreement}
                  visibleArticles={visibleArticles}
                  isArticlePickerOpen={isArticlePickerOpen}
                  onArticlePickerOpenChange={onArticlePickerOpenChange}
                  onSelectArticleToEdit={onSelectArticleToEdit}
                  onSendDraft={onPrimaryAction}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
