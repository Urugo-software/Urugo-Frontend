"use client";

import { useMemo } from "react";
import { useLocale } from "next-intl";
import {
  useLandlordNotifications,
  useMarkAllLandlordNotificationsRead,
  useMarkLandlordNotificationRead,
} from "@/hooks/query/landlord-account.hooks";
import type { AppLocale } from "@/i18n/config";
import { formatDateTimeLocalized } from "@/i18n/formatting";
import { mapNotificationTypeToCategory } from "@/lib/api/landlord-account.api";
import {
  useLiveAdminNotificationsQuery,
  useMarkAllLiveAdminNotificationsReadMutation,
  useMarkLiveAdminNotificationReadMutation,
} from "@/hooks/query/admin-platform.hooks";
import { useRenterWorkspace } from "@/store/renter-workspace.store";
import type { HeaderNotificationPreviewItem } from "@/types/dashboard-notifications.types";

export function useDashboardNotifications(pathname: string) {
  const locale = useLocale() as AppLocale;
  const isAdmin = pathname.startsWith("/admin");
  const isLandlord = pathname.startsWith("/landlord");
  const isRenter = pathname.startsWith("/renter");

  const landlordNotifQuery = useLandlordNotifications(
    { page: 1, limit: 5 },
    isLandlord,
  );
  const { mutate: markLandlordNotificationRead } = useMarkLandlordNotificationRead();
  const { mutate: markAllLandlordNotificationsRead } = useMarkAllLandlordNotificationsRead();

  const adminNotifQuery = useLiveAdminNotificationsQuery(
    { page: 1, limit: 5 },
    isAdmin,
  );
  const { mutate: markAdminRead } = useMarkLiveAdminNotificationReadMutation();
  const { mutate: markAllAdminRead } = useMarkAllLiveAdminNotificationsReadMutation();

  const renterNotifications = useRenterWorkspace((s) => s.notifications);
  const markRenterRead = useRenterWorkspace((s) => s.markNotificationRead);
  const markAllRenterRead = useRenterWorkspace((s) => s.markAllNotificationsRead);

  return useMemo(() => {
    let viewAllHref = "/renter/notifications";
    let items: HeaderNotificationPreviewItem[] = [];
    let unreadCount = 0;

    if (isLandlord) {
      viewAllHref = "/landlord/notifications";
      const rows = landlordNotifQuery.data?.notifications ?? [];
      unreadCount = landlordNotifQuery.data?.unreadCount ?? 0;
      items = rows.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        timestamp: formatDateTimeLocalized(n.createdAt, locale),
        isUnread: !n.isRead,
        categoryLabel: mapNotificationTypeToCategory(n.type),
        href: n.actionUrl || "/landlord/notifications",
      }));
    } else if (isRenter) {
      viewAllHref = "/renter/notifications";
      unreadCount = renterNotifications.filter((n) => !n.read).length;
      items = renterNotifications.slice(0, 5).map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        timestamp: n.date,
        isUnread: !n.read,
        categoryLabel: n.category,
        href: n.href || "/renter/notifications",
      }));
    } else if (isAdmin) {
      viewAllHref = "/admin/notifications";
      const rows = adminNotifQuery.data?.items ?? [];
      unreadCount = adminNotifQuery.data?.unreadCount ?? 0;
      items = rows.map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        timestamp: formatDateTimeLocalized(n.createdAt, locale),
        isUnread: !n.isRead,
        categoryLabel: n.type,
        href: n.actionUrl || "/admin/notifications",
      }));
    }

    const handleLandlordMarkRead = (id: string) => {
      const target = landlordNotifQuery.data?.notifications.find((n) => n.id === id);
      if (target && !target.isRead) {
        markLandlordNotificationRead(id);
      }
    };

    const handleLandlordMarkAllRead = () => {
      markAllLandlordNotificationsRead();
    };

    return {
      items,
      unreadCount,
      hasUnread: unreadCount > 0,
      viewAllHref,
      onMarkRead: isAdmin
        ? markAdminRead
        : isLandlord
          ? handleLandlordMarkRead
          : isRenter
            ? markRenterRead
            : undefined,
      onMarkAllRead: isAdmin
        ? () => markAllAdminRead()
        : isLandlord
          ? handleLandlordMarkAllRead
          : isRenter
            ? markAllRenterRead
            : undefined,
    };
  }, [
    adminNotifQuery.data,
    isAdmin,
    isLandlord,
    isRenter,
    landlordNotifQuery.data,
    locale,
    markAdminRead,
    markAllAdminRead,
    markAllLandlordNotificationsRead,
    markAllRenterRead,
    markLandlordNotificationRead,
    markRenterRead,
    renterNotifications,
  ]);
}
