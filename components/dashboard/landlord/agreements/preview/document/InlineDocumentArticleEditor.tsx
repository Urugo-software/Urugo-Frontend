import { useEffect, useRef, type KeyboardEvent } from "react";
import { Check, Info, RotateCcw, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AgreementArticle } from "@/types/agreement.types";
import {
  getArticlePlaceholders,
  getPlaceholderDisplayLabel,
} from "@/utils/agreement-utils";

interface InlineDocumentArticleEditorProps {
  article: AgreementArticle;
  draftTitle: string;
  draftContent: string;
  isKinyarwanda: boolean;
  errorMessage?: string | null;
  canResetToStandard?: boolean;
  onChange: (updates: { title?: string; content?: string }) => void;
  onSave: () => void;
  onCancel: () => void;
  onResetStandard?: () => void;
  onDelete?: () => void;
}

export function InlineDocumentArticleEditor({
  article,
  draftTitle,
  draftContent,
  isKinyarwanda,
  errorMessage,
  canResetToStandard = false,
  onChange,
  onSave,
  onCancel,
  onResetStandard,
  onDelete,
}: InlineDocumentArticleEditorProps) {
  const t = useTranslations("landlord.agreements.editor.articleCard");
  const tInline = useTranslations("landlord.agreements.preview.inlineEditor");
  const titleInputRef = useRef<HTMLInputElement>(null);
  const placeholders = getArticlePlaceholders(article);
  const lang = isKinyarwanda ? "rw" : "en";

  useEffect(() => {
    titleInputRef.current?.focus();
  }, [article.id]);

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    }
  }

  return (
    <div onKeyDown={handleKeyDown} className="space-y-3 border border-brand/60 bg-amber-50/30 p-4 font-sans ring-2 ring-brand/25 print:border-none print:bg-white print:p-0 print:ring-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[12.5px] font-bold uppercase tracking-wide text-ink">
            {isKinyarwanda ? "Ingingo ya " : "Article "}
            {article.number}
          </span>
          <span className="bg-brand/10 px-2 py-0.5 text-[11.5px] font-semibold text-brand">
            {tInline("editingBadge")}
          </span>
        </div>
        {canResetToStandard && onResetStandard && (
          <button type="button" onClick={onResetStandard} className="inline-flex cursor-pointer items-center gap-1 text-[12px] text-faint hover:text-ink print:hidden">
            <RotateCcw className="size-3" />
            <span>{t("resetWording")}</span>
          </button>
        )}
      </div>

      {placeholders.length > 0 && (
        <p className="flex items-start gap-1.5 border border-amber-200 bg-amber-50/80 px-2.5 py-2 text-[12px] text-amber-950 print:hidden">
          <Info className="mt-0.5 size-3.5 shrink-0 text-amber-700" />
          <span>
            {t("dynamicFieldsHint", {
              fields: placeholders.map((p) => getPlaceholderDisplayLabel(p, lang)).join(", "),
            })}
          </span>
        </p>
      )}

      <div>
        <label htmlFor={`inline-article-title-${article.id}`} className="mb-1 block text-[12px] font-semibold uppercase tracking-wider text-faint">
          {t("headingLabel")}
        </label>
        <input ref={titleInputRef} id={`inline-article-title-${article.id}`} type="text" value={draftTitle} onChange={(e) => onChange({ title: e.target.value })} placeholder={t("headingPlaceholder")} className="w-full border border-line bg-white px-3 py-2 text-[13px] font-semibold text-ink placeholder:text-faint focus:border-ink focus:outline-none" />
      </div>

      <div>
        <label htmlFor={`inline-article-content-${article.id}`} className="mb-1 block text-[12px] font-semibold uppercase tracking-wider text-faint">
          {t("contentLabel")}
        </label>
        <textarea id={`inline-article-content-${article.id}`} rows={5} value={draftContent} onChange={(e) => onChange({ content: e.target.value })} placeholder={t("contentPlaceholder")} className="w-full border border-line bg-white p-3 text-[13px] leading-relaxed text-ink placeholder:text-faint focus:border-ink focus:outline-none" />
      </div>

      {errorMessage && (
        <p role="alert" className="text-[12px] font-medium text-red-600">{errorMessage}</p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 print:hidden">
        <div>
          {onDelete && (
            <Button type="button" variant="outline" onClick={onDelete} className="h-8.5 cursor-pointer rounded-none border-line bg-white px-3 text-[12px] font-medium text-red-700 hover:border-red-300 hover:bg-red-50">
              <Trash2 className="size-3.5" />
              <span>{tInline("deleteArticle")}</span>
            </Button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={onCancel} className="h-8.5 cursor-pointer rounded-none border-line bg-white px-3.5 text-[12px] font-medium text-ink hover:bg-surface">
            <X className="size-3.5" />
            <span>{tInline("cancelEdit")}</span>
          </Button>
          <Button type="button" onClick={onSave} className="h-8.5 cursor-pointer rounded-none bg-ink px-4 text-[12px] font-semibold text-white hover:bg-black">
            <Check className="size-3.5" />
            <span>{tInline("saveChanges")}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
