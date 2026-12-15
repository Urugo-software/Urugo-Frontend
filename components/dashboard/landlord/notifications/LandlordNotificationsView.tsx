"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { AdminConsentBanner } from "@/components/dashboard/admin/shared/AdminConsentBanner";
import { DashboardSearchInput } from "@/components/shared/DashboardSearchInput";
import { Pagination } from "@/components/shared/Pagination";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import {
  useLandlordNotifications,
  useMarkAllLandlordNotificationsRead,
  useMarkLandlordNotificationRead,
} from "@/hooks/query/landlord-account.hooks";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { mapLandlordNotificationDto } from "@/lib/api/landlord-account.api";
import { toLandlordServiceMode } from "@/mappers/landlord-plan.mapper";
import { NotificationList } from "./NotificationList";
import { NotificationsHeader } from "./NotificationsHeader";
import { NotificationTabs } from "./NotificationTabs";

const PAGE_SIZE = 20;

export function LandlordNotificationsView() {
  const t = useTranslations("landlord.notifications");
  const { data: session } = useAuthSession();
  const serviceMode = toLandlordServiceMode(session?.selectedLandlordPlan) ?? "managed";
  const [activeTab, setActiveTab] = useState("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const query = useLandlordNotifications({ page, limit: PAGE_SIZE, unreadOnly });
  const markReadMutation = useMarkLandlordNotificationRead();
  const markAllMutation = useMarkAllLandlordNotificationsRead();

  const items = useMemo(
    () => (query.data?.notifications ?? []).map(mapLandlordNotificationDto),
    [query.data?.notifications],
  );
  const scopedNotifications = useMemo(
    () =>
      serviceMode === "listing_only"
        ? items.filter((item) => item.category === "inquiry" || item.category === "viewing" || item.category === "system")
        : items,
    [items, serviceMode],
  );
  const filteredNotifications = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedNotifications.filter((item) => {
      if (activeTab !== "all" && item.category !== activeTab) return false;
      if (q && !item.title.toLowerCase().includes(q) && !item.message.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [activeTab, scopedNotifications, search]);

  const unreadCount = query.data?.unreadCount ?? 0;
  const pagination = query.data?.pagination;
  const getTabCount = (tabId: string) =>
    scopedNotifications.filter((item) => tabId === "all" || item.category === tabId).length;

  const handleMarkRead = (id: string) => {
    markReadMutation.mutate(id, { onError: () => toast.error(t("markReadError")) });
  };
  const handleMarkAllRead = () => {
    markAllMutation.mutate(undefined, { onError: () => toast.error(t("markAllError")) });
  };
  const resetFilters = () => { setActiveTab("all"); setUnreadOnly(false); setSearch(""); setPage(1); };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <div className="max-w-7xl space-y-6">
        <AdminConsentBanner party="landlord" />
        <NotificationsHeader
          unreadCount={unreadCount}
          unreadOnly={unreadOnly}
          onToggleUnreadOnly={() => { setUnreadOnly((prev) => !prev); setPage(1); }}
          onMarkAllRead={handleMarkAllRead}
        />
        <DashboardSearchInput value={search} onChange={setSearch} placeholder={t("searchPlaceholder")} label={t("searchAria")} className="max-w-md" />
        <NotificationTabs activeTab={activeTab} onTabChange={setActiveTab} getCount={getTabCount} serviceMode={serviceMode} />

        {query.isLoading ? (
          <SectionLoading message={t("loading")} />
        ) : query.isError ? (
          <SectionError message={t("loadError")} onRetry={() => void query.refetch()} />
        ) : (
          <>
            <NotificationList
              items={filteredNotifications}
              hasFilters={activeTab !== "all" || unreadOnly || Boolean(search)}
              isBusy={markReadMutation.isPending || markAllMutation.isPending}
              onResetFilters={resetFilters}
              onMarkRead={handleMarkRead}
            />
            {pagination && pagination.totalPages > 1 ? (
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                totalItems={pagination.total}
                itemsPerPage={pagination.limit}
                itemLabel={t("paginationLabel")}
                onPageChange={setPage}
              />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
