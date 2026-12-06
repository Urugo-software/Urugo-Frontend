"use client";

import type { KeyboardEvent } from "react";
import { Pencil } from "lucide-react";
import { useTranslations } from "next-intl";
import type { AgreementArticle } from "@/types/agreement.types";
import { renderInterpolatedArticle } from "@/utils/agreement-utils";
import { InlineDocumentArticleEditor } from "./InlineDocumentArticleEditor";

export interface InlineArticleEditorControl {
  editingArticleId: string | null;
  highlightedArticleId: string | null;
  draftTitle: string;
  draftContent: string;
  inlineError: string | null;
  canResetArticle: (article: AgreementArticle) => boolean;
  onSelectArticle: (articleId: string) => void;
  onDraftChange: (updates: { title?: string; content?: string }) => void;
  onSaveInline: () => void;
  onCancelInline: () => void;
  onResetStandard: (article: AgreementArticle) => void;
  onDeleteInline?: (article: AgreementArticle) => void;
}

interface Props {
  article: AgreementArticle;
  variables: Record<string, string | number | undefined>;
  isKinyarwanda: boolean;
  inlineEditor?: InlineArticleEditorControl;
}

export function DocumentArticleItem({
  article,
  variables,
  isKinyarwanda,
  inlineEditor,
}: Props) {
  const tInline = useTranslations("landlord.agreements.preview.inlineEditor");
  const rendered = renderInterpolatedArticle(article, variables);
  const isEditing = inlineEditor?.editingArticleId === article.id;
  const isHighlighted = inlineEditor?.highlightedArticleId === article.id;
  const isClickable = Boolean(inlineEditor && !isEditing);

  function handleActivate() {
    if (!inlineEditor || isEditing) return;
    if (typeof window !== "undefined") {
      const selectedText = window.getSelection()?.toString().trim();
      if (selectedText) return;
    }
    inlineEditor.onSelectArticle(article.id);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!isClickable) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inlineEditor?.onSelectArticle(article.id);
    }
  }

  return (
    <div
      id={`contract-article-${article.id}`}
      data-article-id={article.id}
      data-article-number={article.number}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onClick={isClickable ? handleActivate : undefined}
      onKeyDown={isClickable ? handleKeyDown : undefined}
      className={`scroll-mt-24 break-inside-avoid text-[13px] leading-relaxed transition-colors ${
        !isEditing && isHighlighted
          ? "-mx-3 bg-brand/5 p-3 ring-2 ring-brand/35 print:mx-0 print:bg-transparent print:p-0 print:ring-0"
          : isClickable
            ? "group -mx-3 cursor-pointer p-3 hover:bg-surface/60 hover:ring-1 hover:ring-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 print:mx-0 print:cursor-auto print:bg-transparent print:p-0 print:ring-0"
            : ""
      }`}
    >
      {isEditing && inlineEditor ? (
        <InlineDocumentArticleEditor
          article={article}
          draftTitle={inlineEditor.draftTitle}
          draftContent={inlineEditor.draftContent}
          isKinyarwanda={isKinyarwanda}
          errorMessage={inlineEditor.inlineError}
          canResetToStandard={inlineEditor.canResetArticle(article)}
          onChange={inlineEditor.onDraftChange}
          onSave={inlineEditor.onSaveInline}
          onCancel={inlineEditor.onCancelInline}
          onResetStandard={() => inlineEditor.onResetStandard(article)}
          onDelete={
            inlineEditor.onDeleteInline
              ? () => inlineEditor.onDeleteInline?.(article)
              : undefined
          }
        />
      ) : (
        <>
          <div className="mb-1 flex items-start justify-between gap-2">
            <h3 className="text-[13px] font-bold uppercase tracking-wide text-ink">
              {isKinyarwanda ? "Ingingo ya " : "Article "}
              {article.number}. {rendered.title}
            </h3>
            {isClickable && (
              <span className="inline-flex shrink-0 items-center gap-1 font-sans text-[11.5px] font-medium text-faint opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 print:hidden">
                <Pencil className="size-3" />
                <span>{tInline("clickToEditHint")}</span>
              </span>
            )}
          </div>
          <p className="text-justify leading-relaxed text-ink">
            {rendered.content}
          </p>
        </>
      )}
    </div>
  );
}
