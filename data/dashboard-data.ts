import {
  LayoutDashboard,
  Calendar,
  Bell,
  User,
  Clock,
  Building2,
  FileText,
  DollarSign,
  Wrench,
  Folder,
  MessageSquare,
  ScrollText,
  CreditCard,
  ShieldCheck,
  Settings,
  History,
  CheckSquare,
  Globe,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { LandlordServiceMode } from "@/types/landlord";

export interface NavItemConfig {
  label: string;
  labelKey?: string;
  sectionKey?: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
}

export interface LandlordBadgeCounts {
  inquiries?: number;
  viewings?: number;
  messages?: number;
  payments?: number;
  issues?: number;
  notifications?: number;
}

export function getLandlordNavItems(
  serviceMode: LandlordServiceMode,
  badges: LandlordBadgeCounts = {},
): NavItemConfig[] {
  const countOrUndefined = (n?: number) => (n && n > 0 ? n : undefined);

  const sharedBase: NavItemConfig[] = [
    { label: "Dashboard", labelKey: "dashboard", href: "/landlord", icon: LayoutDashboard },
    { label: "My Properties", labelKey: "myProperties", href: "/landlord/properties", icon: Building2 },
    { label: "Clarifications", labelKey: "clarifications", href: "/landlord/clarifications", icon: CheckSquare },
    {
      label: "Inquiries",
      labelKey: "inquiries",
      href: "/landlord/inquiries",
      icon: MessageSquare,
      badge: countOrUndefined(badges.inquiries),
    },
    {
      label: "Viewings",
      labelKey: "viewings",
      href: "/landlord/viewings",
      icon: Calendar,
      badge: countOrUndefined(badges.viewings),
    },
  ];

  const managedItems: NavItemConfig[] = [
    { label: "Renters", labelKey: "renters", href: "/landlord/renters", icon: User },
    {
      label: "Messages",
      labelKey: "messages",
      href: "/landlord/messages",
      icon: MessageSquare,
      badge: countOrUndefined(badges.messages),
    },
    { label: "Agreements", labelKey: "agreements", href: "/landlord/agreements", icon: FileText },
    { label: "Tenancies", labelKey: "tenancies", href: "/landlord/tenancies", icon: ScrollText },
    {
      label: "Payments",
      labelKey: "payments",
      href: "/landlord/payments",
      icon: CreditCard,
      badge: countOrUndefined(badges.payments),
    },
    {
      label: "Renter History",
      labelKey: "renterHistory",
      href: "/landlord/renter-history",
      icon: History,
      badge: countOrUndefined(badges.issues),
    },
  ];

  const notificationsItem: NavItemConfig = {
    label: "Notifications",
    labelKey: "notifications",
    href: "/landlord/notifications",
    icon: Bell,
    badge: countOrUndefined(badges.notifications),
  };

  return serviceMode === "listing_only"
    ? [...sharedBase, notificationsItem]
    : [...sharedBase, ...managedItems, notificationsItem];
}

export interface RenterNavOptions {
  pendingPayments?: number;
  actionableIssues?: number;
  unreadMessages?: number;
  unreadNotifications?: number;
}

export function getRenterNavItems(
  options: RenterNavOptions = {},
): NavItemConfig[] {
  const badge = (n?: number) => (n && n > 0 ? n : undefined);

  return [
    { label: "Overview", labelKey: "overview", href: "/renter", icon: LayoutDashboard },
    { label: "My Property", labelKey: "myProperty", href: "/renter/property", icon: Building2 },
    { label: "Lease", labelKey: "lease", href: "/renter/lease", icon: ScrollText },
    {
      label: "Payments",
      labelKey: "payments",
      href: "/renter/payments",
      icon: DollarSign,
      badge: badge(options.pendingPayments),
    },
    {
      label: "Rental History",
      labelKey: "rentalHistory",
      href: "/renter/rental-history",
      icon: History,
      badge: badge(options.actionableIssues),
    },
    { label: "Documents", labelKey: "documents", href: "/renter/documents", icon: Folder },
    {
      label: "Messages",
      labelKey: "messages",
      href: "/renter/messages",
      icon: MessageSquare,
      badge: badge(options.unreadMessages),
    },
    {
      label: "Notifications",
      labelKey: "notifications",
      href: "/renter/notifications",
      icon: Bell,
      badge: badge(options.unreadNotifications),
    },
  ];
}

export function isNavItemActive(
  pathname: string,
  href: string,
  rootHref: string,
): boolean {
  if (href === "#") return false;
  const cleanHref = href.split(/[?#]/)[0] ?? href;
  if (cleanHref === rootHref) return pathname === rootHref;
  return pathname === cleanHref || pathname.startsWith(`${cleanHref}/`);
}

export const roleNavItems: Record<"landlord" | "renter", NavItemConfig[]> = {
  landlord: [
    { label: "Dashboard", href: "/landlord", icon: LayoutDashboard },
    {
      label: "My Properties",
      href: "/landlord/properties",
      icon: Building2,
    },
    { label: "Renters", href: "/landlord/renters", icon: User },
    { label: "Agreements", href: "/landlord/agreements", icon: FileText },
    { label: "Tenancies", href: "/landlord/tenancies", icon: ScrollText },
    {
      label: "Renter History",
      href: "/landlord/renter-history",
      icon: FileText,
    },
    {
      label: "Notifications",
      href: "/landlord/notifications",
      icon: Bell,
    },
  ],
  renter: [
    { label: "Overview", href: "/renter", icon: LayoutDashboard },
    { label: "My Property", href: "/renter/property", icon: Building2 },
    { label: "Lease", href: "/renter/lease", icon: ScrollText },
    { label: "Payments", href: "/renter/payments", icon: DollarSign },
    {
      label: "Messages",
      href: "/renter/messages",
      icon: MessageSquare,
    },
    { label: "Documents", href: "/renter/documents", icon: Folder },
    {
      label: "Notifications",
      href: "/renter/notifications",
      icon: Bell,
    },
  ],
};

export interface AdminBadgeCounts {
  approvals?: number;
  verification?: number;
  complaints?: number;
  moderation?: number;
  notifications?: number;
}

export function getAdminNavItems(
  badges: AdminBadgeCounts = {},
): NavItemConfig[] {
  const badge = (n?: number) => (n && n > 0 ? n : undefined);

  return [
    { label: "Overview", labelKey: "overview", sectionKey: "adminSectionOverview", href: "/admin", icon: LayoutDashboard },
    { label: "Analytics", labelKey: "analytics", sectionKey: "adminSectionOverview", href: "/admin/analytics", icon: Calendar },
    { label: "Approvals", labelKey: "approvals", sectionKey: "adminSectionOperations", href: "/admin/approvals", icon: CheckSquare, badge: badge(badges.approvals) },
    { label: "Verification", labelKey: "verification", sectionKey: "adminSectionOperations", href: "/admin/property-verification", icon: ShieldCheck, badge: badge(badges.verification) },
    { label: "Complaints", labelKey: "complaints", sectionKey: "adminSectionOperations", href: "/admin/complaints", icon: MessageSquare, badge: badge(badges.complaints) },
    { label: "Moderation", labelKey: "moderation", sectionKey: "adminSectionOperations", href: "/admin/moderation", icon: Wrench, badge: badge(badges.moderation) },
    { label: "Users", labelKey: "users", sectionKey: "adminSectionDirectory", href: "/admin/users", icon: User },
    { label: "Properties", labelKey: "properties", sectionKey: "adminSectionDirectory", href: "/admin/properties", icon: Building2 },
    { label: "Leases", labelKey: "leases", sectionKey: "adminSectionDirectory", href: "/admin/leases", icon: ScrollText },
    { label: "Renter's History", labelKey: "renterHistory", sectionKey: "adminSectionDirectory", href: "/admin/renter-history", icon: FileText },
    { label: "Payments", labelKey: "payments", sectionKey: "adminSectionFinance", href: "/admin/payments", icon: CreditCard },
    { label: "Notifications", labelKey: "notifications", sectionKey: "adminSectionFinance", href: "/admin/notifications", icon: Bell, badge: badge(badges.notifications) },
    { label: "Public Content", labelKey: "publicContent", sectionKey: "adminSectionGovernance", href: "/admin/public-content", icon: Globe },
    { label: "Audit Logs", labelKey: "auditLogs", sectionKey: "adminSectionGovernance", href: "/admin/audit-logs", icon: Clock },
    { label: "Admin Management", labelKey: "adminManagement", sectionKey: "adminSectionGovernance", href: "/admin/admin-management", icon: User },
    { label: "Settings", labelKey: "settings", sectionKey: "adminSectionGovernance", href: "/admin/settings", icon: Settings },
  ];
}

export const adminNavItems: NavItemConfig[] = getAdminNavItems();
