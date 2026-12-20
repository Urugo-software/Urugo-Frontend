"use client";

import { cn } from "@/lib/utils";
import type { RenterNotificationDto } from "@/lib/api/renter-notifications.api";

export type NotificationCategory = "all" | "rent" | "maintenance" | "lease" | "history" | "inquiry";

const TABS = [
  "all",
  "rent",
  "maintenance",
  "lease",
  "history",
  "inquiry",
] as const;

export function mapNotificationCategory(type: string): string {
  const categoryMap: Record<string, string> = {
    PAYMENT_DUE: "rent",
    PAYMENT_OVERDUE: "rent",
    GRACE_ENDING: "rent",
    PAYMENT_CLAIM_SUBMITTED: "rent",
    PAYMENT_CONFIRMED: "rent",
    PAYMENT_REJECTED: "rent",
    PAYMENT_DESTINATION_VERIFIED: "rent",
    MAINTENANCE_SCHEDULED: "maintenance",
    MAINTENANCE_COMPLETED: "maintenance",
    MAINTENANCE_CANCELLED: "maintenance",
    LEASE_EXPIRING: "lease",
    AGREEMENT_SENT_FOR_REVIEW: "lease",
    AGREEMENT_REVIEWED: "lease",
    RENTER_DEBT_REPORTED: "history",
    RENTER_DEBT_DISPUTED: "history",
    RENTER_DEBT_RESOLVED: "history",
    RENTER_DEBT_WITHDRAWN: "history",
    RENTER_DEBT_SETTLED: "history",
    VIEWING_REQUESTED: "inquiry",
    VIEWING_CONFIRMED: "inquiry",
    VIEWING_REJECTED: "inquiry",
    VIEWING_RESCHEDULED: "inquiry",
    VIEWING_CANCELLED: "inquiry",
  };
  return categoryMap[type] || "all";
}

interface NotificationCategoryTabsProps {
  notifications: RenterNotificationDto[] | undefined;
  activeTab: NotificationCategory;
  onTabChange: (tab: NotificationCategory) => void;
  t: (key: string, params?: Record<string, string | number | Date>) => string;
}

export function NotificationCategoryTabs({
  notifications = [],
  activeTab,
  onTabChange,
  t,
}: NotificationCategoryTabsProps) {
  return (
    <div
      role="tablist"
      aria-label={t("categoriesAria")}
      className="flex items-center gap-4 overflow-x-auto border-b border-line sm:gap-6"
    >
      {TABS.map((tabId) => {
        const count = notifications?.filter((n) => {
          const category = mapNotificationCategory(n.type);
          return tabId === "all" || category === tabId;
        }).length ?? 0;
        return (
          <button
            key={tabId}
            type="button"
            role="tab"
            aria-selected={activeTab === tabId}
            onClick={() => onTabChange(tabId as NotificationCategory)}
            className={cn(
              "-mb-px flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border-b-2 pb-3 pt-1 text-sm transition-colors",
              activeTab === tabId
                ? "border-ink font-semibold text-ink"
                : "border-transparent font-medium text-body hover:text-ink",
            )}
          >
            <span>{t(`categories.${tabId}`)}</span>
            {count > 0 && (
              <span className="font-ibm text-xs text-faint">{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
