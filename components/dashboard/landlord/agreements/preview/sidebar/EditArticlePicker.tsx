import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { FileEdit, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type { AgreementArticle } from "@/types/agreement.types";
import { selectVisibleArticleByNumber } from "@/utils/agreement-utils";

interface EditArticlePickerProps {
  visibleArticles: readonly AgreementArticle[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectArticle: (articleId: string) => void;
}

export function EditArticlePicker({
  visibleArticles,
  isOpen,
  onOpenChange,
  onSelectArticle,
}: EditArticlePickerProps) {
  const t = useTranslations("landlord.agreements.preview.sidebar");
  const tCommon = useTranslations("common");
  const inputRef = useRef<HTMLInputElement>(null);
  const [articleInput, setArticleInput] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  function handleClose() {
    setArticleInput("");
    setErrorMessage(null);
    onOpenChange(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = selectVisibleArticleByNumber(visibleArticles, articleInput);
    if (!result.ok) {
      setErrorMessage(
        result.error === "empty"
          ? t("editArticleErrorEmpty")
          : result.error === "invalid_number"
            ? t("editArticleErrorInvalid")
            : t("editArticleErrorRange", { min: result.min, max: result.max }),
      );
      inputRef.current?.focus();
      return;
    }
    setArticleInput("");
    setErrorMessage(null);
    onOpenChange(false);
    onSelectArticle(result.article.id);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      handleClose();
    }
  }

  if (!isOpen) {
    return (
      <Button
        type="button"
        onClick={() => onOpenChange(true)}
        disabled={visibleArticles.length === 0}
        className="flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-none bg-ink text-[12.5px] font-semibold text-white transition-colors hover:bg-black"
      >
        <FileEdit className="size-3.5" />
        <span>{t("editArticleButton")}</span>
      </Button>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-2.5 border border-line bg-surface/30 p-3">
      <div className="flex items-start justify-between gap-2">
        <label htmlFor="agreement-article-number-picker" className="text-[12.5px] font-semibold text-ink">
          {t("editArticlePrompt")}
        </label>
        <button type="button" onClick={handleClose} aria-label={tCommon("actions.close")} className="cursor-pointer p-0.5 text-faint hover:text-ink">
          <X className="size-3.5" />
        </button>
      </div>
      <p id="agreement-article-picker-hint" className="text-[12px] text-faint">
        {t("editArticleRange", { max: visibleArticles.length })}
      </p>
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          id="agreement-article-number-picker"
          type="text"
          inputMode="numeric"
          value={articleInput}
          onChange={(e) => {
            setArticleInput(e.target.value);
            if (errorMessage) setErrorMessage(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={t("editArticlePlaceholder")}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby={errorMessage ? "agreement-article-picker-hint agreement-article-picker-error" : "agreement-article-picker-hint"}
          className="h-9 min-w-0 flex-1 border border-line bg-white px-2.5 text-[13px] text-ink placeholder:text-faint focus:border-ink focus:outline-none"
        />
        <Button type="submit" className="h-9 shrink-0 cursor-pointer rounded-none bg-ink px-3.5 text-[12.5px] font-semibold text-white hover:bg-black">
          {t("editArticleGo")}
        </Button>
      </div>
      {errorMessage && (
        <p id="agreement-article-picker-error" role="alert" className="text-[12px] font-medium text-red-600">
          {errorMessage}
        </p>
      )}
    </form>
  );
}
