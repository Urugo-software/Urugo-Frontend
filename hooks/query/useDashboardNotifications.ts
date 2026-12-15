"use client";

import { useMemo } from "react";
import { useLocale } from "next-intl";
import { notificationsData } from "@/data/home-seeker-data";
import {
  useLandlordNotifications,
  useMarkAllLandlordNotificationsRead,
  useMarkLandlordNotificationRead,
} from "@/hooks/query/landlord-account.hooks";
import type { AppLocale } from "@/i18n/config";
import { formatDateTimeLocalized } from "@/i18n/formatting";
import { mapNotificationTypeToCategory } from "@/lib/api/landlord-account.api";
import { useAdminWorkspace } from "@/store/admin-workspace.store";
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

  const adminNotifications = useAdminWorkspace((s) => s.notifications);
  const markAdminRead = useAdminWorkspace((s) => s.markNotificationRead);
  const markAllAdminRead = useAdminWorkspace((s) => s.markAllNotificationsRead);

  const renterNotifications = useRenterWorkspace((s) => s.notifications);
  const markRenterRead = useRenterWorkspace((s) => s.markNotificationRead);
  const markAllRenterRead = useRenterWorkspace((s) => s.markAllNotificationsRead);

  return useMemo(() => {
    let viewAllHref = "/home-seeker/notifications";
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
      unreadCount = adminNotifications.filter((n) => n.isUnread).length;
      items = adminNotifications.slice(0, 5).map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        timestamp: n.createdAt,
        isUnread: n.isUnread,
        categoryLabel: n.audience,
        href: n.href,
      }));
    } else {
      viewAllHref = "/home-seeker/notifications";
      unreadCount = notificationsData.filter((n) => n.unread).length;
      items = notificationsData.slice(0, 4).map((n, idx) => ({
        id: `seeker-notif-${idx}`,
        title: n.title,
        message: n.detail,
        timestamp: n.time,
        isUnread: !!n.unread,
        categoryLabel: "Visit",
        href: "/home-seeker/notifications",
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
        ? markAllAdminRead
        : isLandlord
          ? handleLandlordMarkAllRead
          : isRenter
            ? markAllRenterRead
            : undefined,
    };
  }, [
    adminNotifications,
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
