"use client";

import toast, { resolveValue, Toaster, type Toast } from "react-hot-toast";
import { AlertCircle, CheckCircle2, Info, Loader2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const TOAST_STYLES: Record<
  Exclude<Toast["type"], "custom">,
  { accent: string; iconWrap: string }
> = {
  success: {
    accent: "border-l-success",
    iconWrap: "border-emerald-200 bg-success-tint text-success",
  },
  error: {
    accent: "border-l-rose-600",
    iconWrap: "border-rose-200 bg-rose-50 text-rose-600",
  },
  loading: {
    accent: "border-l-brand-blue",
    iconWrap: "border-blue-200 bg-brand-tint text-brand-blue",
  },
  blank: {
    accent: "border-l-brand",
    iconWrap: "border-line bg-surface text-ink",
  },
};

function ToastIcon({ type }: { type: Exclude<Toast["type"], "custom"> }) {
  if (type === "success") return <CheckCircle2 aria-hidden="true" className="size-4" />;
  if (type === "error") return <AlertCircle aria-hidden="true" className="size-4" />;
  if (type === "loading") return <Loader2 aria-hidden="true" className="size-4 animate-spin" />;
  return <Info aria-hidden="true" className="size-4" />;
}

export function AppToaster() {
  const tActions = useTranslations("common.actions");

  return (
    <Toaster
      position="top-center"
      gutter={10}
      containerClassName="print:hidden !inset-3 sm:!inset-4"
      toastOptions={{
        duration: 4200,
        success: { duration: 3800 },
        error: { duration: 5500 },
      }}
    >
      {(t) => {
        if (t.type === "custom") {
          return <>{resolveValue(t.message, t)}</>;
        }

        const style = TOAST_STYLES[t.type];
        const isError = t.type === "error";

        return (
          <div
            className={cn(
              "pointer-events-auto flex w-[calc(100vw-1.5rem)] max-w-[420px] items-start gap-3 rounded-none border border-line border-l-[3px] bg-white px-3.5 py-3 font-sans text-ink shadow-[0_12px_32px_-8px_rgba(14,17,22,0.16),0_2px_6px_-1px_rgba(14,17,22,0.06)] sm:w-auto sm:min-w-[300px] sm:px-4 sm:py-3.5",
              style.accent,
              t.visible ? "urugo-toast-enter" : "urugo-toast-exit",
              t.className,
            )}
            style={t.style}
          >
            <span
              className={cn(
                "mt-0.5 flex size-7 shrink-0 items-center justify-center border",
                style.iconWrap,
              )}
            >
              {t.icon ?? <ToastIcon type={t.type} />}
            </span>

            <div
              {...t.ariaProps}
              role={isError ? "alert" : "status"}
              aria-live={isError ? "assertive" : "polite"}
              className="min-w-0 flex-1 self-center break-words text-[13px] font-medium leading-snug tracking-[-0.01em] text-ink sm:text-sm"
            >
              {resolveValue(t.message, t)}
            </div>

            {t.type !== "loading" && (
              <button
                type="button"
                onClick={() => toast.dismiss(t.id)}
                aria-label={tActions("dismiss")}
                className="flex size-7 shrink-0 cursor-pointer items-center justify-center border border-transparent text-faint transition-colors hover:border-line hover:bg-surface hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            )}
          </div>
        );
      }}
    </Toaster>
  );
}
