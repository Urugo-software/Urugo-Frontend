"use client";

import { useCallback, useState } from "react";
import type { AgreementArticle } from "@/types/agreement.types";
import { moveArticleToIndex } from "@/utils/agreement-utils";

interface UseArticleDragReorderOptions {
  articles: AgreementArticle[];
  onReorder: (articles: AgreementArticle[]) => void;
}

export function useArticleDragReorder({
  articles,
  onReorder,
}: UseArticleDragReorderOptions) {
  const [draggedArticleId, setDraggedArticleId] = useState<string | null>(null);
  const [dragOverArticleId, setDragOverArticleId] = useState<string | null>(
    null,
  );

  const handleDragStart = useCallback((articleId: string) => {
    setDraggedArticleId(articleId);
    setDragOverArticleId(null);
  }, []);

  const handleDragOver = useCallback((articleId: string) => {
    setDragOverArticleId((current) =>
      current === articleId ? current : articleId,
    );
  }, []);

  const handleDragLeave = useCallback((articleId: string) => {
    setDragOverArticleId((current) =>
      current === articleId ? null : current,
    );
  }, []);

  const handleDrop = useCallback(
    (targetArticleId: string) => {
      if (draggedArticleId && draggedArticleId !== targetArticleId) {
        const fromIndex = articles.findIndex(
          (article) => article.id === draggedArticleId,
        );
        const toIndex = articles.findIndex(
          (article) => article.id === targetArticleId,
        );

        if (fromIndex !== -1 && toIndex !== -1) {
          const reordered = moveArticleToIndex(articles, fromIndex, toIndex);
          if (reordered !== articles) onReorder(reordered);
        }
      }

      setDraggedArticleId(null);
      setDragOverArticleId(null);
    },
    [articles, draggedArticleId, onReorder],
  );

  const handleDragEnd = useCallback(() => {
    setDraggedArticleId(null);
    setDragOverArticleId(null);
  }, []);

  return {
    draggedArticleId,
    dragOverArticleId,
    handleDragStart,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleDragEnd,
  };
}
