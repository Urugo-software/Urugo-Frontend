"use client";

import {
  ArrowUp,
  ArrowDown,
  ChevronDown,
  GripVertical,
  Info,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { AgreementArticle } from "@/types/agreement.types";
import { CANONICAL_18_ARTICLES } from "@/data/agreement-templates";
import {
  getArticlePlaceholders,
  getPlaceholderDisplayLabel,
} from "@/utils/agreement-utils";

interface Props {
  article: AgreementArticle;
  index: number;
  totalArticles: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onUpdate: (id: string, updates: Partial<AgreementArticle>) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onDelete: (id: string) => void;
  language: "en" | "rw";
  draggedArticleId: string | null;
  draggedArticleIndex: number;
  dragOverArticleId: string | null;
  onArticleDragStart: (id: string) => void;
  onArticleDragOver: (id: string) => void;
  onArticleDragLeave: (id: string) => void;
  onArticleDrop: (id: string) => void;
  onArticleDragEnd: () => void;
}

export function ArticleEditorCard({
  article,
  index,
  totalArticles,
  isExpanded,
  onToggleExpand,
  onUpdate,
  onMoveUp,
  onMoveDown,
  onDelete,
  language,
  draggedArticleId,
  draggedArticleIndex,
  dragOverArticleId,
  onArticleDragStart,
  onArticleDragOver,
  onArticleDragLeave,
  onArticleDrop,
  onArticleDragEnd,
}: Props) {
  const t = useTranslations("landlord.agreements.editor.articleCard");
  const isFirst = index === 0;
  const isLast = index === totalArticles - 1;
  const isDragging = draggedArticleId === article.id;
  const isDropTarget = dragOverArticleId === article.id && !isDragging;
  const dropBefore = isDropTarget && draggedArticleIndex > index;

  const standardDef = article.standardNumber
    ? CANONICAL_18_ARTICLES.find(
        (d) => d.standardNumber === article.standardNumber,
      )
    : null;

  const defaultTitle = standardDef
    ? language === "rw"
      ? standardDef.titleRw
      : standardDef.titleEn
    : "";

  const defaultContent = standardDef
    ? language === "rw"
      ? standardDef.contentRw
      : standardDef.contentEn
    : "";

  const isModifiedFromDefault = Boolean(
    standardDef &&
      (article.title.trim() !== defaultTitle.trim() ||
        article.content.trim() !== defaultContent.trim()),
  );
  const articlePlaceholders = getArticlePlaceholders(article);

  const handleResetToStandardDefault = () => {
    if (!standardDef) return;
    onUpdate(article.id, {
      title: defaultTitle,
      content: defaultContent,
    });
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        onArticleDragOver(article.id);
      }}
      onDragLeave={(event) => {
        const nextTarget = event.relatedTarget;
        if (
          !(nextTarget instanceof Node) ||
          !event.currentTarget.contains(nextTarget)
        ) {
          onArticleDragLeave(article.id);
        }
      }}
      onDrop={(event) => {
        event.preventDefault();
        onArticleDrop(article.id);
      }}
      className={`relative border transition-colors ${
        isDragging
          ? "border-dashed border-brand/60 bg-white opacity-60"
          : isDropTarget
            ? "border-brand bg-brand/5 ring-1 ring-brand/20"
            : "border-line bg-white"
      }`}
    >
      {isDropTarget && (
        <span
          className={`pointer-events-none absolute inset-x-0 h-0.5 bg-brand ${
            dropBefore ? "top-0" : "bottom-0"
          }`}
          aria-hidden="true"
        />
      )}

      <div className="flex items-center justify-between gap-2 px-4 py-2 transition-colors hover:bg-surface/50">
        <div className="flex min-w-0 flex-1 items-center gap-1">
          <span
            draggable
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", article.id);
              onArticleDragStart(article.id);
            }}
            onDragEnd={onArticleDragEnd}
            aria-hidden="true"
            title={t("dragTitle")}
            className="shrink-0 cursor-grab select-none p-1 text-faint hover:text-ink active:cursor-grabbing"
          >
            <GripVertical className="size-4" />
          </span>

          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={onToggleExpand}
            className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1.5 text-left"
          >
            <span className="w-6 shrink-0 font-mono text-[13px] font-semibold text-faint">
              {article.number}.
            </span>

            <span className="truncate text-[13px] font-medium text-ink sm:text-sm">
              {article.title || t("articleFallback", { number: article.number })}
            </span>

            {article.isCustom && (
              <span className="shrink-0 text-[12.5px] font-normal lowercase text-faint">
                {t("customBadge")}
              </span>
            )}

            {isModifiedFromDefault && (
              <span className="shrink-0 text-[12.5px] font-normal text-amber-700">
                {t("editedBadge")}
              </span>
            )}
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onMoveUp(index)}
            aria-label={t("moveUpAria", { number: article.number })}
            className="cursor-pointer p-1.5 text-faint hover:text-ink disabled:cursor-not-allowed disabled:opacity-20"
            title={t("moveUpTitle")}
          >
            <ArrowUp className="size-3.5" />
          </button>
          <button
            type="button"
            disabled={isLast}
            onClick={() => onMoveDown(index)}
            aria-label={t("moveDownAria", { number: article.number })}
            className="cursor-pointer p-1.5 text-faint hover:text-ink disabled:cursor-not-allowed disabled:opacity-20"
            title={t("moveDownTitle")}
          >
            <ArrowDown className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(article.id)}
            aria-label={t("deleteAria", { number: article.number })}
            className="ml-0.5 cursor-pointer p-1.5 text-faint hover:text-red-600"
            title={t("deleteTitle")}
          >
            <Trash2 className="size-3.5" />
          </button>
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-label={
              isExpanded
                ? t("collapseAria", { number: article.number })
                : t("expandAria", { number: article.number })
            }
            onClick={onToggleExpand}
            className="ml-1 cursor-pointer p-1 text-faint hover:text-ink"
          >
            <ChevronDown
              className={`size-4 transition-transform duration-200 ${
                isExpanded ? "rotate-180 text-ink" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-4 border-t border-line bg-surface/10 p-4 sm:p-5">
          {articlePlaceholders.length > 0 && (
            <p className="flex items-start gap-1.5 border border-amber-200 bg-amber-50/70 px-3 py-2 text-[12px] text-amber-950">
              <Info className="mt-0.5 size-3.5 shrink-0 text-amber-700" />
              <span>
                {t("dynamicFieldsHint", {
                  fields: articlePlaceholders
                    .map((token) => getPlaceholderDisplayLabel(token, language))
                    .join(", "),
                })}
              </span>
            </p>
          )}

          <div>
            <label
              htmlFor={`article-title-${article.id}`}
              className="mb-1.5 block text-[12.5px] font-medium text-faint"
            >
              {t("headingLabel")}
            </label>
            <input
              id={`article-title-${article.id}`}
              type="text"
              value={article.title}
              onChange={(e) => onUpdate(article.id, { title: e.target.value })}
              placeholder={t("headingPlaceholder")}
              className="w-full border border-line bg-white px-3 py-2 text-[13px] font-medium text-ink placeholder:text-faint focus:border-ink focus:outline-none sm:text-sm"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor={`article-content-${article.id}`}
                className="block text-[12.5px] font-medium text-faint"
              >
                {t("contentLabel")}
              </label>
              {isModifiedFromDefault && (
                <button
                  type="button"
                  onClick={handleResetToStandardDefault}
                  className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] text-faint hover:text-ink"
                  title={t("resetWordingTitle")}
                >
                  <RotateCcw className="size-3" />
                  <span>{t("resetWording")}</span>
                </button>
              )}
            </div>
            <textarea
              id={`article-content-${article.id}`}
              rows={6}
              value={article.content}
              onChange={(e) =>
                onUpdate(article.id, { content: e.target.value })
              }
              placeholder={t("contentPlaceholder")}
              className="w-full border border-line bg-white p-3 font-sans text-[13px] leading-relaxed text-ink placeholder:text-faint focus:border-ink focus:outline-none sm:text-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
}
