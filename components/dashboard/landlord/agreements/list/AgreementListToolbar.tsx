"use client";

import { useTranslations } from "next-intl";
import { DashboardSearchInput } from "@/components/shared/DashboardSearchInput";
import { cn } from "@/lib/utils";
import type { AgreementFilterTab } from "@/types/agreement.types";
import { AGREEMENT_TABS } from "./agreement-list.config";

interface AgreementListToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeTab: AgreementFilterTab;
  onTabChange: (tab: AgreementFilterTab) => void;
  totalCount: number;
}

export function AgreementListToolbar({
  searchQuery,
  onSearchChange,
  activeTab,
  onTabChange,
  totalCount,
}: AgreementListToolbarProps) {
  const t = useTranslations("landlord.agreements");

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-bold tracking-tight text-ink sm:text-lg">
            {t("header.title")}
          </h2>
          <span className="border border-line bg-surface px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-body">
            {totalCount}
          </span>
        </div>

        <DashboardSearchInput
          value={searchQuery}
          onChange={onSearchChange}
          label={t("list.searchLabel")}
          placeholder={t("list.searchPlaceholder")}
          className="w-full sm:max-w-xs"
        />
      </div>

      <div
        role="tablist"
        aria-label={t("list.tabsAriaLabel")}
        className="flex items-center gap-4 overflow-x-auto border-b border-line"
      >
        {AGREEMENT_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "-mb-px cursor-pointer whitespace-nowrap border-b-2 px-1 pb-3 pt-2 text-[13px] tracking-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue sm:text-sm",
                isActive
                  ? "border-brand-blue font-semibold text-ink"
                  : "border-transparent font-medium text-body hover:border-line hover:text-ink",
              )}
            >
              {t(`list.tabs.${tab.id}`)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
