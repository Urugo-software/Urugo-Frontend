"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";

interface DestinationModalShellProps {
  title: string;
  subtitle: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

export function DestinationModalShell({
  title,
  subtitle,
  closeLabel,
  onClose,
  children,
}: DestinationModalShellProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto border border-line bg-white p-5 shadow-lg sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
          <div className="min-w-0">
            <h4 className="text-lg font-bold tracking-tight text-ink">{title}</h4>
            <p className="mt-1 text-[13px] leading-relaxed text-body">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center border border-transparent text-body transition-colors hover:border-line hover:bg-surface hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
