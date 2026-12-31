"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("common.errorBoundary");
  const tActions = useTranslations("common.actions");

  useEffect(() => {
    console.error("[RootError]", error.name, error.digest ?? "no-digest");
  }, [error]);

  return (
    <div
      role="alert"
      className="flex min-h-screen items-center justify-center bg-surface/30 p-6"
    >
      <div className="w-full max-w-md border border-line bg-white p-6">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center border border-line bg-surface text-rose-700">
            <AlertTriangle aria-hidden="true" className="size-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-ink">{t("title")}</h1>
            <p className="mt-1 text-[13px] leading-relaxed text-body">{t("description")}</p>
            {error.digest ? (
              <p className="mt-2 font-mono text-xs text-faint">Ref: {error.digest}</p>
            ) : null}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
          <Link
            href="/"
            className="inline-flex h-9 items-center border border-line bg-white px-3.5 text-xs font-semibold text-ink hover:bg-surface"
          >
            {tActions("backToHome")}
          </Link>
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-9 items-center border border-line bg-ink px-3.5 text-xs font-semibold text-white hover:bg-ink/90"
          >
            <RefreshCw aria-hidden="true" className="mr-1.5 size-3.5" />
            {tActions("tryAgain")}
          </button>
        </div>
      </div>
    </div>
  );
}
