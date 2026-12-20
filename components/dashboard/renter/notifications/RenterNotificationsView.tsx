"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { AdminConsentBanner } from "@/components/dashboard/admin/shared/AdminConsentBanner";
import { DashboardSearchInput } from "@/components/shared/DashboardSearchInput";
import SectionLoading from "@/components/shared/SectionLoading";
import SectionError from "@/components/shared/SectionError";
import {
  useRenterNotificationsList,
  useMarkRenterNotificationAsRead,
  useMarkAllRenterNotificationsAsRead,
} from "@/hooks/query/renter-notifications.hooks";
import { NotificationCategoryTabs, mapNotificationCategory, type NotificationCategory } from "./NotificationCategoryTabs";
import { NotificationPageHeader } from "./NotificationPageHeader";
import { NotificationList } from "./NotificationList";

export function RenterNotificationsView() {
  const t = useTranslations("renter.notifications");
  const [activeTab, setActiveTab] = useState<NotificationCategory>("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [search, setSearch] = useState("");

  const { data, isLoading, isError, refetch } = useRenterNotificationsList(
    1,
    10,
    unreadOnly,
  );
  const { mutate: markAsRead } = useMarkRenterNotificationAsRead();
  const { mutate: markAllAsRead } = useMarkAllRenterNotificationsAsRead();

  const notifications = data?.notifications;
  const unreadCount = data?.unreadCount ?? 0;
  const filtered = useMemo(() => {
    if (!notifications) return [];
    const q = search.trim().toLowerCase();
    return notifications.filter((n) => {
      const category = mapNotificationCategory(n.type);
      if (activeTab !== "all" && category !== activeTab) return false;
      return !q || `${n.title} ${n.message}`.toLowerCase().includes(q);
    });
  }, [activeTab, notifications, search]);

  if (isLoading) return <SectionLoading message={t("loading")} />;
  if (isError) return <SectionError message={t("loadError")} onRetry={() => void refetch()} />;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <div className="max-w-7xl space-y-6">
        <AdminConsentBanner party="renter" />
        <NotificationPageHeader
          unreadCount={unreadCount}
          unreadOnly={unreadOnly}
          onToggleUnreadOnly={() => setUnreadOnly((prev) => !prev)}
          onMarkAllRead={() => markAllAsRead()}
          t={t}
        />
        <DashboardSearchInput
          value={search}
          onChange={setSearch}
          placeholder={t("searchPlaceholder")}
          label={t("searchLabel")}
          className="max-w-md"
        />
        <NotificationCategoryTabs
          notifications={notifications}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          t={t}
        />
        <NotificationList
          items={filtered.map((n) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            date: n.createdAt,
            read: n.isRead,
            category: mapNotificationCategory(n.type) as "rent" | "maintenance" | "lease" | "history" | "inquiry",
            href: n.actionUrl || undefined,
            actionLabel: "View",
          }))}
          hasFilters={activeTab !== "all" || unreadOnly || Boolean(search.trim())}
          onResetFilters={() => {
            setActiveTab("all");
            setUnreadOnly(false);
            setSearch("");
          }}
          onMarkRead={markAsRead}
        />
      </div>
    </div>
  );
}
