"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  getAdminNavItems,
  getLandlordNavItems,
  getRenterNavItems,
  isNavItemActive,
  roleNavItems,
  type NavItemConfig,
} from "@/data/dashboard-data";
import { useLandlordNotifications } from "@/hooks/query/landlord-account.hooks";
import { useLandlordDashboardStats } from "@/hooks/query/landlord-dashboard.hooks";
import { useLandlordInquiries } from "@/hooks/query/landlord-inquiries.hooks";
import { useLandlordViewings } from "@/hooks/query/landlord-viewings.hooks";
import {
  useConversationsQuery,
  useMessagesRealtimeStream,
} from "@/hooks/query/direct-messages.hooks";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { filterAdminNavItemsByPermissions } from "@/utils/admin-permissions";
import { toLandlordServiceMode } from "@/mappers/landlord-plan.mapper";
import { useAdminWorkspace } from "@/store/admin-workspace.store";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import { resolveSidebarBadgeCount } from "@/utils/sidebar-account";

export function useDashboardNavigation(
  pathname: string,
  fallbackRole: "landlord" | "renter" = "renter",
) {
  const tNav = useTranslations("common.navigation");
  const searchParams = useSearchParams();
  const isAdmin = pathname.startsWith("/admin");
  const isLandlord = pathname.startsWith("/landlord");
  const isRenter = pathname.startsWith("/renter");
  const renterLeaseId = isRenter ? searchParams.get("leaseId") : null;

  const { data: sessionUser } = useAuthSession();
  const storeServiceMode = useLandlordWorkspace((s) => s.serviceMode);
  const serviceMode =
    toLandlordServiceMode(sessionUser?.selectedLandlordPlan) ?? storeServiceMode;
  const isManagedLandlord = isLandlord && serviceMode !== "listing_only";

  const newInquiriesQuery = useLandlordInquiries(
    { page: 1, limit: 1, status: "NEW" },
    isLandlord,
  );
  const pendingViewingsQuery = useLandlordViewings(
    { page: 1, limit: 1, status: "Pending" },
    { enabled: isLandlord, refetchInterval: 60_000 },
  );
  const landlordStatsQuery = useLandlordDashboardStats(isManagedLandlord);
  const landlordNotifQuery = useLandlordNotifications(
    { page: 1, limit: 5 },
    isLandlord,
  );
  const canUseDirectMessages = isManagedLandlord || isRenter;
  const conversationsQuery = useConversationsQuery(canUseDirectMessages);
  useMessagesRealtimeStream(Boolean(sessionUser?.id) && canUseDirectMessages);

  const unreadMessagesCount = resolveSidebarBadgeCount(
    (conversationsQuery.data ?? []).reduce((sum, conv) => sum + conv.unreadCount, 0),
  );

  const newInquiryCount = resolveSidebarBadgeCount(
    newInquiriesQuery.data?.pagination.total,
  );
  const pendingViewingCount = resolveSidebarBadgeCount(
    pendingViewingsQuery.data?.pagination.total,
  );
  const pendingPaymentClaimsCount = resolveSidebarBadgeCount(
    landlordStatsQuery.data?.financials?.summary.pendingClaimsCount,
  );
  const actionableDebtReportsCount = resolveSidebarBadgeCount(
    landlordStatsQuery.data?.debtReports.actionable,
  );
  const unreadLandlordNotificationsCount = resolveSidebarBadgeCount(
    landlordNotifQuery.data?.unreadCount,
  );

  const adminApprovals = useAdminWorkspace((s) => s.approvals);
  const adminProperties = useAdminWorkspace((s) => s.properties);
  const adminCases = useAdminWorkspace((s) => s.cases);
  const adminNotifications = useAdminWorkspace((s) => s.notifications);

  const derivedRole: "landlord" | "renter" = isRenter
    ? "renter"
    : isLandlord
      ? "landlord"
      : fallbackRole;

  const rootHref = isAdmin ? "/admin" : `/${derivedRole}`;

  const rawNavList: NavItemConfig[] = useMemo(() => {
    if (isAdmin) {
      return filterAdminNavItemsByPermissions(
        getAdminNavItems({
          approvals: adminApprovals.filter(
            (a) => a.status === "Pending Consent" || a.status === "Approved",
          ).length,
          verification: adminProperties.filter(
            (p) =>
              p.verification === "Pending" ||
              p.verification === "Needs Information",
          ).length,
          complaints: adminCases.filter(
            (c) =>
              c.kind === "complaint" &&
              c.status !== "Resolved" &&
              c.status !== "Rejected",
          ).length,
          moderation: adminCases.filter(
            (c) =>
              c.kind === "moderation" &&
              c.status !== "Resolved" &&
              c.status !== "Rejected",
          ).length,
          notifications: adminNotifications.filter((n) => n.isUnread).length,
        }),
        sessionUser,
      );
    }

    if (isLandlord) {
      return getLandlordNavItems(serviceMode, {
        inquiries: newInquiryCount,
        viewings: pendingViewingCount,
        messages: unreadMessagesCount,
        payments: pendingPaymentClaimsCount,
        issues: actionableDebtReportsCount,
        notifications: unreadLandlordNotificationsCount,
      });
    }

    if (isRenter) {
      return getRenterNavItems({
        unreadMessages: unreadMessagesCount,
      });
    }

    return roleNavItems[derivedRole] || [];
  }, [
    actionableDebtReportsCount,
    adminApprovals,
    adminCases,
    adminNotifications,
    adminProperties,
    derivedRole,
    isAdmin,
    isLandlord,
    isRenter,
    newInquiryCount,
    pendingPaymentClaimsCount,
    pendingViewingCount,
    serviceMode,
    sessionUser,
    unreadLandlordNotificationsCount,
    unreadMessagesCount,
  ]);

  const navList: NavItemConfig[] = useMemo(() => {
    const leaseScoped = new Set([
      "/renter",
      "/renter/property",
      "/renter/lease",
      "/renter/payments",
    ]);
    return rawNavList.map((item) => ({
      ...item,
      href:
        renterLeaseId && leaseScoped.has(item.href)
          ? `${item.href}?leaseId=${encodeURIComponent(renterLeaseId)}`
          : item.href,
      label: item.labelKey ? tNav(item.labelKey) : item.label,
    }));
  }, [rawNavList, renterLeaseId, tNav]);

  const activeWorkspaceRole: "renter" | "landlord" | "admin" =
    isAdmin ? "admin" : derivedRole;

  return {
    isAdmin,
    isLandlord,
    isRenter,
    activeWorkspaceRole,
    serviceMode,
    rootHref,
    navList,
    isActive: (href: string) => isNavItemActive(pathname, href, rootHref),
  };
}
