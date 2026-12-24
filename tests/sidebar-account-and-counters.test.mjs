import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  resolveSidebarAccount,
  resolveSidebarBadgeCount,
} from "../utils/sidebar-account.ts";

const rootDir = process.cwd();
const read = (rel) => readFileSync(path.join(rootDir, rel), "utf8");

function flattenKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, full));
    } else {
      assert.equal(typeof v, "string", `Expected string for key ${full}`);
      assert.ok(v.trim().length > 0, `Empty translation for key ${full}`);
      keys.push(full);
    }
  }
  return keys.sort();
}

test("resolveSidebarBadgeCount only returns positive integer counts and hides 0/invalid values", () => {
  assert.equal(resolveSidebarBadgeCount(undefined), undefined);
  assert.equal(resolveSidebarBadgeCount(null), undefined);
  assert.equal(resolveSidebarBadgeCount(0), undefined);
  assert.equal(resolveSidebarBadgeCount(-4), undefined);
  assert.equal(resolveSidebarBadgeCount(Number.NaN), undefined);
  assert.equal(resolveSidebarBadgeCount(Number.POSITIVE_INFINITY), undefined);
  assert.equal(resolveSidebarBadgeCount(1), 1);
  assert.equal(resolveSidebarBadgeCount(5.8), 5);
});

test("resolveSidebarAccount derives display name, initials, email, and actual role from session user", () => {
  assert.deepEqual(
    resolveSidebarAccount({
      name: "  Aline Mukamana  ",
      email: "aline@urugo.rw",
      role: "LANDLORD",
    }),
    {
      displayName: "Aline Mukamana",
      email: "aline@urugo.rw",
      initials: "AM",
      roleKey: "landlord",
    },
  );

  assert.deepEqual(
    resolveSidebarAccount({
      name: "Jean",
      email: "jean@urugo.rw",
      role: "RENTER",
    }),
    {
      displayName: "Jean",
      email: "jean@urugo.rw",
      initials: "J",
      roleKey: "renter",
    },
  );

  assert.deepEqual(
    resolveSidebarAccount({
      name: "Admin User",
      email: "admin@urugo.rw",
      role: "SUPER_ADMIN",
    }),
    {
      displayName: "Admin User",
      email: "admin@urugo.rw",
      initials: "AU",
      roleKey: "superAdmin",
    },
  );

  assert.deepEqual(resolveSidebarAccount(undefined), {
    displayName: "",
    email: "",
    initials: "",
    roleKey: "member",
  });
});

test("useDashboardNavigation removes all mock landlord/renter sidebar counters and reuses live API queries", () => {
  const navHook = read("hooks/useDashboardNavigation.ts");
  assert.match(navHook, /useLandlordInquiries\(\s*\{ page: 1, limit: 1, status: "NEW" \},\s*isLandlord/s);
  assert.match(navHook, /useLandlordViewings\(\s*\{ page: 1, limit: 1, status: "Pending" \}/s);
  assert.match(navHook, /useLandlordDashboardStats\(isManagedLandlord\)/);
  assert.match(navHook, /useLandlordNotifications\(\s*\{ page: 1, limit: 5 \},\s*isLandlord/s);
  assert.match(navHook, /getRenterNavItems\(\{\s*unreadMessages:/);

  // Must not read mock arrays from landlord or renter workspace stores for counters
  assert.equal(navHook.includes("useRenterWorkspace"), false);
  assert.equal(navHook.includes("s.inquiries"), false);
  assert.equal(navHook.includes("s.payments"), false);
  assert.equal(navHook.includes("landlordNotifications"), false);
  assert.equal(navHook.includes("renterNotifications"), false);
  assert.equal(navHook.includes("s.issues"), false);
  assert.equal(navHook.includes("iss-501"), false);
  assert.equal(navHook.includes("useDashboardPersona"), false);

  // Static fallback nav config must not contain hardcoded mock badges
  const dashboardData = read("data/dashboard-data.ts");
  const roleNavSection = dashboardData.slice(
    dashboardData.indexOf("export const roleNavItems"),
    dashboardData.indexOf("export interface AdminBadgeCounts"),
  );
  assert.equal(/badge:\s*\d+/.test(roleNavSection), false, "roleNavItems must not hardcode numeric badges");

  // SidebarItem hides zero and empty badges
  const sidebarItem = read("components/dashboard/SidebarItem.tsx");
  assert.match(sidebarItem, /badge !== undefined && badge !== 0 && badge !== ""/);
});

test("SidebarAccountMenu uses real session data, accessible DropdownMenu, and existing useLogout safely", () => {
  const menu = read("components/dashboard/SidebarAccountMenu.tsx");
  const lineCount = menu.split(/\r?\n/).length;
  assert.ok(lineCount <= 120, `SidebarAccountMenu.tsx has ${lineCount} lines (must be <= 120)`);

  assert.match(menu, /useAuthSession/);
  assert.match(menu, /resolveSidebarAccount/);
  assert.match(menu, /useLogout/);
  assert.match(menu, /DropdownMenu/);
  assert.match(menu, /DropdownMenuTrigger/);
  assert.match(menu, /DropdownMenuContent/);
  assert.match(menu, /DropdownMenuItem/);
  assert.match(menu, /type="button"/);
  assert.match(menu, /aria-label=\{t\("openAria"\)\}/);
  assert.match(menu, /if \(logout\.isPending\) return;/);
  assert.match(menu, /disabled=\{logout\.isPending\}/);
  assert.match(menu, /closeOnClick=\{false\}/);
  assert.match(menu, /tActions\("signingOut"\)/);
  assert.match(menu, /tActions\("signOut"\)/);

  // Must not link/navigate unintentionally or read mock user persona/stores
  assert.equal(menu.includes("next/link"), false);
  assert.equal(menu.includes("useDashboardPersona"), false);
  assert.equal(menu.includes("useLandlordWorkspace"), false);
  assert.equal(menu.includes("useRenterWorkspace"), false);
  assert.equal(menu.includes("Yves Kamanzi"), false);

  // Existing logout hook clears query cache, redirects to /auth/sign-in, and maps errors safely
  const logoutHook = read("hooks/mutate/useLogout.ts");
  assert.match(logoutHook, /logoutUserService/);
  assert.match(logoutHook, /queryClient\.clear\(\)/);
  assert.match(logoutHook, /router\.replace\("\/auth\/sign-in"\)/);
  assert.match(logoutHook, /toUserFacingApiError/);
});

test("Desktop and mobile sidebars mount SidebarAccountMenu and coordinate Escape cleanly on mobile", () => {
  const desktop = read("components/dashboard/DashboardSidebar.tsx");
  assert.match(desktop, /<SidebarAccountMenu \/>/);
  assert.equal(desktop.includes("WorkspaceRoleSwitcher"), false);
  assert.equal(desktop.includes("persona."), false);

  const mobile = read("components/dashboard/mobile-nav/mobile-sidebar.tsx");
  assert.match(mobile, /<SidebarAccountMenu/);
  assert.match(mobile, /onOpenChange=\{setAccountMenuOpen\}/);
  assert.match(mobile, /onAfterLogout=\{\(\) => setMobileSidebarOpen\(false\)\}/);
  assert.match(mobile, /event\.key === "Escape" && !accountMenuOpen && !event\.defaultPrevented/);
  assert.equal(mobile.includes("WorkspaceRoleSwitcher"), false);
  assert.equal(mobile.includes("persona."), false);
});

test("EN and RW common.accountMenu translations are in 100% key parity", () => {
  const en = JSON.parse(read("messages/en/common.json"));
  const rw = JSON.parse(read("messages/rw/common.json"));
  assert.ok(en.accountMenu, "Missing EN common.accountMenu");
  assert.ok(rw.accountMenu, "Missing RW common.accountMenu");
  assert.deepEqual(flattenKeys(en.accountMenu), flattenKeys(rw.accountMenu));
  assert.deepEqual(flattenKeys(en), flattenKeys(rw));
});
