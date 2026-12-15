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
      <div className="w-full max-w-md border border-line bg-white p-5 shadow-lg">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="text-base font-bold text-ink">{title}</h4>
            <p className="mt-1 text-xs text-body">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="cursor-pointer p-1 text-body hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
