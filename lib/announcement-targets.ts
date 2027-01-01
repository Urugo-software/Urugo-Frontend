export type AnnouncementGroupId = "public" | "renter" | "landlord";

export interface AnnouncementTargetOption {
  key: string;
  labelKey: string;
  path: string;
  isGroup?: boolean;
}

export interface AnnouncementTargetGroup {
  id: AnnouncementGroupId;
  groupKey: string;
  labelKey: string;
  descriptionKey: string;
  options: AnnouncementTargetOption[];
}

export const DEFAULT_ANNOUNCEMENT_TARGETS: readonly string[] = ["public:all"];

/**
 * Canonical route targeting catalog matching backend VALID_ANNOUNCEMENT_TARGETS.
 * Internal organization (/admin/**) routes are strictly excluded.
 */
export const ANNOUNCEMENT_TARGET_GROUPS: readonly AnnouncementTargetGroup[] = [
  {
    id: "public",
    groupKey: "public:all",
    labelKey: "targetGroupPublic",
    descriptionKey: "targetGroupPublicDesc",
    options: [
      { key: "public:all", labelKey: "targetPublicAll", path: "/*", isGroup: true },
      { key: "public:/", labelKey: "targetPublicHome", path: "/" },
      { key: "public:/properties", labelKey: "targetPublicProperties", path: "/properties" },
      { key: "public:/features", labelKey: "targetPublicFeatures", path: "/features" },
      { key: "public:/how-it-works", labelKey: "targetPublicHowItWorks", path: "/how-it-works" },
      { key: "public:/privacy", labelKey: "targetPublicPrivacy", path: "/privacy" },
      { key: "public:/terms", labelKey: "targetPublicTerms", path: "/terms" },
      { key: "public:/viewing-action", labelKey: "targetPublicViewingAction", path: "/viewing-action" },
    ],
  },
  {
    id: "renter",
    groupKey: "renter:all",
    labelKey: "targetGroupRenter",
    descriptionKey: "targetGroupRenterDesc",
    options: [
      { key: "renter:all", labelKey: "targetRenterAll", path: "/renter/*", isGroup: true },
      { key: "renter:/renter", labelKey: "targetRenterOverview", path: "/renter" },
      { key: "renter:/renter/property", labelKey: "targetRenterProperty", path: "/renter/property" },
      { key: "renter:/renter/lease", labelKey: "targetRenterLease", path: "/renter/lease" },
      { key: "renter:/renter/payments", labelKey: "targetRenterPayments", path: "/renter/payments" },
      { key: "renter:/renter/documents", labelKey: "targetRenterDocuments", path: "/renter/documents" },
      { key: "renter:/renter/messages", labelKey: "targetRenterMessages", path: "/renter/messages" },
      { key: "renter:/renter/notifications", labelKey: "targetRenterNotifications", path: "/renter/notifications" },
      { key: "renter:/renter/rental-history", labelKey: "targetRenterHistory", path: "/renter/rental-history" },
      { key: "renter:/renter/help-center", labelKey: "targetRenterHelp", path: "/renter/help-center" },
      { key: "renter:/renter/settings", labelKey: "targetRenterSettings", path: "/renter/settings" },
    ],
  },
  {
    id: "landlord",
    groupKey: "landlord:all",
    labelKey: "targetGroupLandlord",
    descriptionKey: "targetGroupLandlordDesc",
    options: [
      { key: "landlord:all", labelKey: "targetLandlordAll", path: "/landlord/*", isGroup: true },
      { key: "landlord:/landlord", labelKey: "targetLandlordOverview", path: "/landlord" },
      { key: "landlord:/landlord/properties", labelKey: "targetLandlordProperties", path: "/landlord/properties" },
      { key: "landlord:/landlord/renters", labelKey: "targetLandlordRenters", path: "/landlord/renters" },
      { key: "landlord:/landlord/tenancies", labelKey: "targetLandlordTenancies", path: "/landlord/tenancies" },
      { key: "landlord:/landlord/agreements", labelKey: "targetLandlordAgreements", path: "/landlord/agreements" },
      { key: "landlord:/landlord/payments", labelKey: "targetLandlordPayments", path: "/landlord/payments" },
      { key: "landlord:/landlord/inquiries", labelKey: "targetLandlordInquiries", path: "/landlord/inquiries" },
      { key: "landlord:/landlord/viewings", labelKey: "targetLandlordViewings", path: "/landlord/viewings" },
      { key: "landlord:/landlord/messages", labelKey: "targetLandlordMessages", path: "/landlord/messages" },
      { key: "landlord:/landlord/notifications", labelKey: "targetLandlordNotifications", path: "/landlord/notifications" },
      { key: "landlord:/landlord/clarifications", labelKey: "targetLandlordClarifications", path: "/landlord/clarifications" },
      { key: "landlord:/landlord/delegations", labelKey: "targetLandlordDelegations", path: "/landlord/delegations" },
      { key: "landlord:/landlord/renter-history", labelKey: "targetLandlordHistory", path: "/landlord/renter-history" },
      { key: "landlord:/landlord/help-center", labelKey: "targetLandlordHelp", path: "/landlord/help-center" },
      { key: "landlord:/landlord/settings", labelKey: "targetLandlordSettings", path: "/landlord/settings" },
    ],
  },
];

export const VALID_ANNOUNCEMENT_TARGET_KEYS = new Set<string>(
  ANNOUNCEMENT_TARGET_GROUPS.flatMap((group) => group.options.map((opt) => opt.key)),
);

const NON_PUBLIC_PREFIXES = ["/admin", "/landlord", "/renter", "/auth", "/agreements"] as const;

function normalizePathname(raw: string): string {
  const withoutQuery = raw.split("?")[0]?.split("#")[0] ?? "/";
  const trimmed = withoutQuery.trim();
  if (!trimmed || trimmed === "/") return "/";
  const withSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withSlash.length > 1 && withSlash.endsWith("/")
    ? withSlash.slice(0, -1)
    : withSlash;
}

function isUnderPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isPublicWebsitePath(pathname: string): boolean {
  return !NON_PUBLIC_PREFIXES.some((prefix) => isUnderPrefix(pathname, prefix));
}

/**
 * Evaluates whether an enabled announcement targeting `targets` should render on `pathname`.
 * Internal organization (/admin/**) routes are always excluded.
 */
export function doesAnnouncementMatchPath(
  targets: readonly string[] | null | undefined,
  rawPathname: string | null | undefined,
): boolean {
  if (!rawPathname || !Array.isArray(targets) || targets.length === 0) {
    return false;
  }
  const pathname = normalizePathname(rawPathname);

  // Hard exclusion: internal organization pages never display public announcements.
  if (isUnderPrefix(pathname, "/admin")) {
    return false;
  }

  for (const rawTarget of targets) {
    const target = typeof rawTarget === "string" ? rawTarget.trim() : "";
    if (!VALID_ANNOUNCEMENT_TARGET_KEYS.has(target)) continue;

    if (target === "public:all") {
      if (isPublicWebsitePath(pathname)) return true;
      continue;
    }
    if (target === "renter:all") {
      if (isUnderPrefix(pathname, "/renter")) return true;
      continue;
    }
    if (target === "landlord:all") {
      if (isUnderPrefix(pathname, "/landlord")) return true;
      continue;
    }

    const colonIdx = target.indexOf(":");
    const routePath = colonIdx >= 0 ? target.slice(colonIdx + 1) : "";
    if (!routePath) continue;

    // Exact match for root/overview pages so they don't match every sibling page.
    if (routePath === "/" || routePath === "/renter" || routePath === "/landlord") {
      if (pathname === routePath) return true;
      continue;
    }

    if (isUnderPrefix(pathname, routePath)) return true;
  }

  return false;
}

export function validateAnnouncementTargets(
  enabled: boolean,
  targets: readonly string[],
): boolean {
  if (!enabled) return true;
  return (
    targets.length > 0 &&
    targets.every((key) => VALID_ANNOUNCEMENT_TARGET_KEYS.has(key))
  );
}

/**
 * Toggles a group or individual target cleanly:
 * - Selecting a group replaces individual entries from that group with the group key.
 * - Deselecting a group removes the group key.
 * - Selecting an individual item while its group is selected keeps the group key intact.
 */
export function toggleAnnouncementTarget(
  current: readonly string[],
  key: string,
): string[] {
  const group = ANNOUNCEMENT_TARGET_GROUPS.find((g) =>
    g.options.some((o) => o.key === key),
  );
  if (!group) return [...current];

  const isGroupKey = key === group.groupKey;
  const set = new Set(current);

  if (isGroupKey) {
    if (set.has(group.groupKey)) {
      set.delete(group.groupKey);
    } else {
      for (const opt of group.options) set.delete(opt.key);
      set.add(group.groupKey);
    }
    return [...set];
  }

  if (set.has(group.groupKey)) {
    return [...set];
  }

  if (set.has(key)) {
    set.delete(key);
  } else {
    set.add(key);
  }
  return [...set];
}
