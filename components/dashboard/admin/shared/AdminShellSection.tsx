"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";

interface AdminShellSectionProps {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
  badgeText?: string;
  hideBadge?: boolean;
}

export function AdminShellSection({
  title,
  description,
  action,
  children,
  badgeText,
  hideBadge = true,
}: AdminShellSectionProps) {
  const t = useTranslations("admin.common");

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-surface/30">
      <div className="space-y-7 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0 space-y-2.5">
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {title}
            </h2>
            <p className="text-sm leading-relaxed tracking-wide text-body md:text-[15px]">{description}</p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
            {!hideBadge ? (
              <span className="border border-line bg-white px-3 py-1.5 text-xs font-semibold text-body">
                {badgeText ?? t("simulatedModeBadge")}
              </span>
            ) : null}
            {action}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
