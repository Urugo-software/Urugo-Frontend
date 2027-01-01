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
  Images,
  Activity,
  Cpu,
  AlertTriangle,
  Database,
  Sliders,
  Server,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { LandlordServiceMode } from "@/types/landlord";
import type { StaffPermission } from "@/utils/admin-permissions";

export interface NavItemConfig {
  label: string;
  labelKey?: string;
  sectionKey?: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
  requiredPermissions?: readonly StaffPermission[];
  superAdminOnly?: boolean;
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
  const delegationsItem: NavItemConfig = {
    label: "Delegations",
    labelKey: "delegations",
    href: "/landlord/delegations",
    icon: ShieldCheck,
  };

  return serviceMode === "listing_only"
    ? [...sharedBase, delegationsItem, notificationsItem]
    : [...sharedBase, ...managedItems, delegationsItem, notificationsItem];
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
    { label: "Overview", labelKey: "overview", sectionKey: "adminSectionOverview", href: "/admin", icon: LayoutDashboard, requiredPermissions: ["reports.view"] },
    { label: "Analytics", labelKey: "analytics", sectionKey: "adminSectionOverview", href: "/admin/analytics", icon: Calendar, requiredPermissions: ["reports.view"] },
    { label: "Approvals", labelKey: "approvals", sectionKey: "adminSectionOperations", href: "/admin/approvals", icon: CheckSquare, badge: badge(badges.approvals), requiredPermissions: ["properties.review"] },
    { label: "Verification", labelKey: "verification", sectionKey: "adminSectionOperations", href: "/admin/property-verification", icon: ShieldCheck, badge: badge(badges.verification), requiredPermissions: ["properties.review"] },
    { label: "Complaints", labelKey: "complaints", sectionKey: "adminSectionOperations", href: "/admin/complaints", icon: MessageSquare, badge: badge(badges.complaints), requiredPermissions: ["moderation.view"] },
    { label: "Moderation", labelKey: "moderation", sectionKey: "adminSectionOperations", href: "/admin/moderation", icon: Wrench, badge: badge(badges.moderation), requiredPermissions: ["moderation.view"] },
    { label: "Users", labelKey: "users", sectionKey: "adminSectionDirectory", href: "/admin/users", icon: User, requiredPermissions: ["users.view"] },
    { label: "Properties", labelKey: "properties", sectionKey: "adminSectionDirectory", href: "/admin/properties", icon: Building2, requiredPermissions: ["properties.view"] },
    { label: "Leases", labelKey: "leases", sectionKey: "adminSectionDirectory", href: "/admin/leases", icon: ScrollText, requiredPermissions: ["leases.view"] },
    { label: "Renter's History", labelKey: "renterHistory", sectionKey: "adminSectionDirectory", href: "/admin/renter-history", icon: FileText, requiredPermissions: ["reports.view"] },
    { label: "Payments", labelKey: "payments", sectionKey: "adminSectionFinance", href: "/admin/payments", icon: CreditCard, requiredPermissions: ["payments.view"] },
    { label: "Notifications", labelKey: "notifications", sectionKey: "adminSectionFinance", href: "/admin/notifications", icon: Bell, badge: badge(badges.notifications), requiredPermissions: ["settings.view"] },
    { label: "Public Content", labelKey: "publicContent", sectionKey: "adminSectionGovernance", href: "/admin/public-content", icon: Globe, requiredPermissions: ["settings.manage"] },
    { label: "Property Gallery", labelKey: "propertyGallery", sectionKey: "adminSectionGovernance", href: "/admin/property-gallery", icon: Images, requiredPermissions: ["settings.manage"] },
    { label: "Audit Logs", labelKey: "auditLogs", sectionKey: "adminSectionGovernance", href: "/admin/audit-logs", icon: Clock, requiredPermissions: ["audit_logs.view"] },
    { label: "Admin Management", labelKey: "adminManagement", sectionKey: "adminSectionGovernance", href: "/admin/admin-management", icon: User, superAdminOnly: true },
    { label: "Delegations", labelKey: "delegations", sectionKey: "adminSectionGovernance", href: "/admin/delegations", icon: ShieldCheck, requiredPermissions: ["delegations.requests.view", "delegations.grants.view"] },
    { label: "Settings", labelKey: "settings", sectionKey: "adminSectionGovernance", href: "/admin/settings", icon: Settings, requiredPermissions: ["settings.view"] },
    { label: "Platform Health", labelKey: "devPlatformHealth", sectionKey: "adminSectionDeveloper", href: "/admin/developer/health", icon: Activity, requiredPermissions: ["integrations.view"] },
    { label: "Error Monitoring", labelKey: "devErrorMonitoring", sectionKey: "adminSectionDeveloper", href: "/admin/developer/errors", icon: AlertTriangle, requiredPermissions: ["integrations.view"] },
    { label: "Database Overview", labelKey: "devDatabaseOverview", sectionKey: "adminSectionDeveloper", href: "/admin/developer/database", icon: Database, requiredPermissions: ["integrations.view"] },
    { label: "System Logs", labelKey: "devSystemLogs", sectionKey: "adminSectionDeveloper", href: "/admin/developer/logs", icon: ScrollText, requiredPermissions: ["integrations.view"] },
    { label: "Background Jobs", labelKey: "devBackgroundJobs", sectionKey: "adminSectionDeveloper", href: "/admin/developer/jobs", icon: Cpu, requiredPermissions: ["integrations.view"] },
    { label: "Services & Infrastructure", labelKey: "devServicesInfrastructure", sectionKey: "adminSectionDeveloper", href: "/admin/developer/services", icon: Server, requiredPermissions: ["integrations.view"] },
    { label: "AI Management", labelKey: "devAiManagement", sectionKey: "adminSectionDeveloper", href: "/admin/developer/ai", icon: Sparkles, requiredPermissions: ["ai.view"] },
    { label: "System Configuration", labelKey: "devSystemConfig", sectionKey: "adminSectionDeveloper", href: "/admin/developer/configuration", icon: Sliders, requiredPermissions: ["integrations.view"] },
  ];
}

export const adminNavItems: NavItemConfig[] = getAdminNavItems();
