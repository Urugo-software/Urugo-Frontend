"use client";

import { AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { Button } from "@/components/ui/button";

export function AdminQueryState({
  isLoading,
  isError,
  onRetry,
  loadingLabel,
  errorTitle,
  errorDescription,
}: {
  isLoading: boolean;
  isError: boolean;
  onRetry?: () => void;
  loadingLabel?: string;
  errorTitle?: string;
  errorDescription?: string;
}) {
  const t = useTranslations("admin.live");
  if (isLoading) {
    return (
      <div role="status" aria-busy="true" className="border border-line bg-white p-10 text-center text-sm text-body">
        {loadingLabel ?? t("loading")}
      </div>
    );
  }
  if (isError) {
    return (
      <EmptyStateBox
        icon={AlertCircle}
        title={errorTitle ?? t("errorTitle")}
        description={errorDescription ?? t("errorDesc")}
        action={
          onRetry ? (
            <Button type="button" variant="outline" onClick={onRetry} className="rounded-none border-line bg-white text-xs font-semibold text-ink hover:bg-surface focus-visible:border-ink/40 focus-visible:ring-ink/15">
              {t("retry")}
            </Button>
          ) : undefined
        }
      />
    );
  }
  return null;
}
