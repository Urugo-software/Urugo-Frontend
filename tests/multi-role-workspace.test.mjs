import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import axios from "axios";

import { toUserFacingApiError } from "../lib/api-error.ts";
import {
  buildLandlordActivationPayload,
  isLandlordCacheQueryKey,
  parseLandlordActivationError,
} from "../utils/landlord-activation.ts";
import { resolveSidebarAccount } from "../utils/sidebar-account.ts";
import {
  canActivateLandlord,
  canSwitchWorkspaces,
  clearWorkspacePreference,
  getActiveWorkspaceFromPath,
  getEffectiveUserRoles,
  getSwitchTargetWorkspace,
  hasLandlordRole,
  hasRenterRole,
  hasStaffRole,
  isAuthorizedForPath,
  isSafeNextPath,
  readWorkspacePreference,
  resolvePostLoginRoute,
  writeWorkspacePreference,
} from "../utils/workspace-roles.ts";

const rootDir = process.cwd();
const read = (rel) => readFileSync(path.join(rootDir, rel), "utf8");

function createMemoryStorage() {
  const map = new Map();
  return {
    get length() {
      return map.size;
    },
    key(index) {
      return [...map.keys()][index] ?? null;
    },
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
    removeItem(key) {
      map.delete(key);
    },
  };
}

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

test("getEffectiveUserRoles treats non-empty user.roles as authoritative and falls back to scalar role only when empty", () => {
  assert.deepEqual(
    getEffectiveUserRoles({ role: "RENTER", roles: ["RENTER", "LANDLORD", "RENTER"] }),
    ["RENTER", "LANDLORD"],
  );
  assert.deepEqual(
    getEffectiveUserRoles({ role: "RENTER", roles: ["LANDLORD"] }),
    ["LANDLORD"],
  );
  assert.deepEqual(
    getEffectiveUserRoles({ role: "RENTER", roles: [] }),
    ["RENTER"],
  );
  assert.deepEqual(getEffectiveUserRoles(null), []);
  assert.equal(hasRenterRole({ role: "LANDLORD", roles: ["LANDLORD", "RENTER"] }), true);
  assert.equal(hasLandlordRole({ role: "RENTER", roles: ["RENTER", "LANDLORD"] }), true);
  assert.equal(hasStaffRole({ role: "SUPER_ADMIN", roles: ["SUPER_ADMIN"] }), true);
  assert.equal(hasStaffRole({ role: "BUSINESS", roles: ["BUSINESS"] }), true);
  assert.equal(hasStaffRole({ role: "DEVELOPER", roles: ["DEVELOPER"] }), true);
  assert.equal(hasStaffRole({ role: "ADMIN", roles: ["ADMIN"] }), false);
  assert.equal(hasStaffRole({ role: "RENTER", roles: ["RENTER", "LANDLORD"] }), false);
});

test("workspace switcher visibility follows the strict role matrix (RENTER + LANDLORD only)", () => {
  const renterOnly = { role: "RENTER", roles: ["RENTER"] };
  const landlordOnly = { role: "LANDLORD", roles: ["LANDLORD"] };
  const dualCustomer = { role: "RENTER", roles: ["RENTER", "LANDLORD"] };
  const superAdmin = { role: "SUPER_ADMIN", roles: ["SUPER_ADMIN"] };
  const business = { role: "BUSINESS", roles: ["BUSINESS"] };
  const developer = { role: "DEVELOPER", roles: ["DEVELOPER"] };
  const agent = { role: "AGENT", roles: ["AGENT"] };
  const staffWithCustomer = { role: "SUPER_ADMIN", roles: ["SUPER_ADMIN", "RENTER", "LANDLORD"] };

  assert.equal(canSwitchWorkspaces(renterOnly), false);
  assert.equal(canSwitchWorkspaces(landlordOnly), false);
  assert.equal(canSwitchWorkspaces(dualCustomer), true);
  assert.equal(canSwitchWorkspaces(superAdmin), false);
  assert.equal(canSwitchWorkspaces(business), false);
  assert.equal(canSwitchWorkspaces(developer), false);
  assert.equal(canSwitchWorkspaces(agent), false);
  assert.equal(canSwitchWorkspaces(staffWithCustomer), false);

  assert.equal(getSwitchTargetWorkspace("/renter", renterOnly), null);
  assert.equal(getSwitchTargetWorkspace("/landlord", landlordOnly), null);
  assert.equal(getSwitchTargetWorkspace("/admin", superAdmin), null);

  assert.deepEqual(getSwitchTargetWorkspace("/renter", dualCustomer), {
    role: "LANDLORD",
    href: "/landlord",
  });
  assert.deepEqual(getSwitchTargetWorkspace("/renter/payments", dualCustomer), {
    role: "LANDLORD",
    href: "/landlord",
  });
  assert.deepEqual(getSwitchTargetWorkspace("/landlord/properties", dualCustomer), {
    role: "RENTER",
    href: "/renter",
  });
  assert.equal(getSwitchTargetWorkspace("/properties/123", dualCustomer), null);
  assert.equal(getActiveWorkspaceFromPath("/renter/settings"), "RENTER");
  assert.equal(getActiveWorkspaceFromPath("/landlord/tenancies"), "LANDLORD");
  assert.equal(getActiveWorkspaceFromPath("/admin"), null);
});

test("resolveSidebarAccount reflects active workspace for dual-role users and prevents single-role spoofing", () => {
  const dualUser = {
    name: "Eric Habimana",
    email: "eric@urugo.rw",
    role: "RENTER",
    roles: ["RENTER", "LANDLORD"],
  };
  assert.equal(resolveSidebarAccount(dualUser, "/renter/payments").roleKey, "renter");
  assert.equal(resolveSidebarAccount(dualUser, "/landlord/properties").roleKey, "landlord");

  const renterOnly = {
    name: "Claudine Uwase",
    email: "claudine@urugo.rw",
    role: "RENTER",
    roles: ["RENTER"],
  };
  assert.equal(resolveSidebarAccount(renterOnly, "/landlord").roleKey, "renter");
});

test("isAuthorizedForPath allows dual-role users across both customer workspaces and blocks unauthorized routes", () => {
  const dual = { role: "RENTER", roles: ["RENTER", "LANDLORD"] };
  const renterOnly = { role: "RENTER", roles: ["RENTER"] };
  const landlordOnly = { role: "LANDLORD", roles: ["LANDLORD"] };
  const superAdmin = { role: "SUPER_ADMIN", roles: ["SUPER_ADMIN"] };

  assert.equal(isAuthorizedForPath(dual, "/renter"), true);
  assert.equal(isAuthorizedForPath(dual, "/renter/agreements"), true);
  assert.equal(isAuthorizedForPath(dual, "/landlord"), true);
  assert.equal(isAuthorizedForPath(dual, "/landlord/properties"), true);
  assert.equal(isAuthorizedForPath(dual, "/admin"), false);

  assert.equal(isAuthorizedForPath(renterOnly, "/renter"), true);
  assert.equal(isAuthorizedForPath(renterOnly, "/landlord"), false);
  assert.equal(isAuthorizedForPath(landlordOnly, "/landlord"), true);
  assert.equal(isAuthorizedForPath(landlordOnly, "/renter"), false);
  assert.equal(isAuthorizedForPath(superAdmin, "/admin/users"), true);
  assert.equal(isAuthorizedForPath(superAdmin, "/landlord"), false);
  assert.equal(isAuthorizedForPath({ role: "ADMIN", roles: ["ADMIN"] }, "/admin"), false);
  assert.equal(isAuthorizedForPath(null, "/renter"), false);

  // Legacy /home-seeker/* routes are denied for every role without exposing HOME_SEEKER
  const business = { role: "BUSINESS", roles: ["BUSINESS"] };
  const developer = { role: "DEVELOPER", roles: ["DEVELOPER"] };
  const agent = { role: "AGENT", roles: ["AGENT"] };
  const legacyHomeSeeker = { role: "HOME_SEEKER", roles: ["HOME_SEEKER"] };
  for (const account of [renterOnly, landlordOnly, dual, superAdmin, business, developer, agent, legacyHomeSeeker]) {
    assert.equal(isAuthorizedForPath(account, "/home-seeker"), false);
    assert.equal(isAuthorizedForPath(account, "/home-seeker/visits"), false);
    assert.equal(isAuthorizedForPath(account, "/home-seeker/settings"), false);
    const redirected = resolvePostLoginRoute(account, { nextPath: "/home-seeker/visits" });
    assert.equal(redirected.startsWith("/home-seeker"), false);
  }

  // AGENT-only account does not loop on /landlord; SUPER_ADMIN/BUSINESS/DEVELOPER go to /admin
  assert.equal(resolvePostLoginRoute(agent), "/");
  assert.equal(resolvePostLoginRoute(superAdmin), "/admin");
  assert.equal(resolvePostLoginRoute(business), "/admin");
  assert.equal(resolvePostLoginRoute(developer), "/admin");
});

test("resolvePostLoginRoute handles safe nextPath, user-scoped preferences, and multi-role defaults", () => {
  const dual = { role: "RENTER", roles: ["RENTER", "LANDLORD"] };
  const renterOnly = { role: "RENTER", roles: ["RENTER"] };
  const superAdmin = { role: "SUPER_ADMIN", roles: ["SUPER_ADMIN"] };

  assert.equal(isSafeNextPath("/landlord/properties?page=2"), true);
  assert.equal(isSafeNextPath("/renter/payments?leaseId=lease-1"), true);
  assert.equal(isSafeNextPath("/landlord/agreements/agr_1/edit"), true);
  assert.equal(isSafeNextPath("//evil.com/phish"), false);
  assert.equal(isSafeNextPath("https://evil.com"), false);
  assert.equal(isSafeNextPath("/auth/sign-in"), false);
  assert.equal(isSafeNextPath("/renter\\evil"), false);
  assert.equal(isSafeNextPath("/landlord/../admin"), false);
  assert.equal(isSafeNextPath("/landlord/%2e%2e/admin"), false);
  assert.equal(isSafeNextPath("/landlord/%2E%2E/admin"), false);
  assert.equal(isSafeNextPath("/landlord/%252e%252e/admin"), false);
  assert.equal(isSafeNextPath("/landlord/..%2fadmin"), false);
  assert.equal(isSafeNextPath("/renter/./../landlord"), false);
  assert.equal(isSafeNextPath("/landlord/%ZZ"), false);

  assert.equal(
    resolvePostLoginRoute({ role: "LANDLORD", roles: ["LANDLORD"] }, { nextPath: "/landlord/../admin" }),
    "/landlord",
  );
  assert.equal(
    resolvePostLoginRoute({ role: "LANDLORD", roles: ["LANDLORD"] }, { nextPath: "/landlord/%2e%2e/admin" }),
    "/landlord",
  );

  // Authorized nextPath takes precedence over preferredWorkspace
  assert.equal(
    resolvePostLoginRoute(dual, {
      nextPath: "/landlord/properties?status=ACTIVE",
      preferredWorkspace: "RENTER",
    }),
    "/landlord/properties?status=ACTIVE",
  );

  // Unauthorized nextPath is ignored in favor of preferredWorkspace / default
  assert.equal(
    resolvePostLoginRoute(renterOnly, {
      nextPath: "/landlord/properties",
      preferredWorkspace: "LANDLORD",
    }),
    "/renter",
  );

  // Valid preferredWorkspace applies for dual-role customers
  assert.equal(
    resolvePostLoginRoute(dual, { preferredWorkspace: "LANDLORD" }),
    "/landlord",
  );
  assert.equal(
    resolvePostLoginRoute(dual, { preferredWorkspace: "RENTER" }),
    "/renter",
  );

  // Staff route ignores customer preferredWorkspace
  assert.equal(
    resolvePostLoginRoute(superAdmin, { preferredWorkspace: "LANDLORD" }),
    "/admin",
  );

  // User-scoped preference persistence and cleanup
  const storage = createMemoryStorage();
  writeWorkspacePreference("user-1", "LANDLORD", storage);
  writeWorkspacePreference("user-2", "RENTER", storage);
  assert.equal(readWorkspacePreference("user-1", storage), "LANDLORD");
  assert.equal(readWorkspacePreference("user-2", storage), "RENTER");
  assert.equal(readWorkspacePreference("user-3", storage), null);

  clearWorkspacePreference("user-1", storage);
  assert.equal(readWorkspacePreference("user-1", storage), null);
  assert.equal(readWorkspacePreference("user-2", storage), "RENTER");

  clearWorkspacePreference(undefined, storage);
  assert.equal(readWorkspacePreference("user-2", storage), null);
});

test("canActivateLandlord allows only eligible RENTER accounts and blocks landlords, staff, unverified, and legacy roles", () => {
  const base = { emailVerified: true, mustChangePassword: false };

  assert.equal(canActivateLandlord({ ...base, role: "RENTER", roles: ["RENTER"] }), true);
  assert.equal(canActivateLandlord({ ...base, role: "RENTER", roles: [] }), true);
  assert.equal(canActivateLandlord({ ...base, role: "RENTER", roles: ["RENTER", "LANDLORD"] }), false);
  assert.equal(canActivateLandlord({ ...base, role: "LANDLORD", roles: ["LANDLORD"] }), false);
  assert.equal(canActivateLandlord({ ...base, role: "SUPER_ADMIN", roles: ["SUPER_ADMIN"] }), false);
  assert.equal(canActivateLandlord({ ...base, role: "BUSINESS", roles: ["BUSINESS"] }), false);
  assert.equal(canActivateLandlord({ ...base, role: "DEVELOPER", roles: ["DEVELOPER"] }), false);
  assert.equal(canActivateLandlord({ ...base, role: "SUPER_ADMIN", roles: ["SUPER_ADMIN", "RENTER"] }), false);
  assert.equal(canActivateLandlord({ ...base, role: "AGENT", roles: ["AGENT"] }), false);
  assert.equal(canActivateLandlord({ ...base, role: "HOME_SEEKER", roles: ["HOME_SEEKER"] }), false);
  assert.equal(canActivateLandlord({ emailVerified: false, mustChangePassword: false, role: "RENTER", roles: ["RENTER"] }), false);
  assert.equal(canActivateLandlord({ emailVerified: true, mustChangePassword: true, role: "RENTER", roles: ["RENTER"] }), false);
  assert.equal(canActivateLandlord(null), false);
});

test("buildLandlordActivationPayload follows Option A (minimal payload, validates only revealed fields)", () => {
  assert.deepEqual(
    buildLandlordActivationPayload({
      selectedPlan: "LISTING_ONLY",
      needsPhone: false,
      phoneNumber: "",
      needsNationalId: false,
      nationalId: "",
    }),
    { ok: true, payload: { selectedLandlordPlan: "LISTING_ONLY" } },
  );

  assert.deepEqual(
    buildLandlordActivationPayload({
      selectedPlan: "MANAGED_PLAN",
      needsPhone: true,
      phoneNumber: "  +250 788 123 456 ",
      needsNationalId: true,
      nationalId: "1199 8800 1234 5678",
    }),
    {
      ok: true,
      payload: {
        selectedLandlordPlan: "MANAGED_PLAN",
        phoneNumber: "+250 788 123 456",
        nationalId: "1199880012345678",
      },
    },
  );

  assert.deepEqual(
    buildLandlordActivationPayload({
      selectedPlan: "LISTING_ONLY",
      needsPhone: true,
      phoneNumber: "   ",
      needsNationalId: false,
      nationalId: "",
    }),
    { ok: false, error: "phoneRequired" },
  );

  assert.deepEqual(
    buildLandlordActivationPayload({
      selectedPlan: "LISTING_ONLY",
      needsPhone: false,
      phoneNumber: "",
      needsNationalId: true,
      nationalId: "12345",
    }),
    { ok: false, error: "nationalIdInvalid" },
  );
});

test("toUserFacingApiError and parseLandlordActivationError extract allow-listed missingFields and handle 403/409/429", () => {
  const makeAxiosError = (status, data, headers = {}) => {
    const err = new axios.AxiosError("Request failed", "ERR_BAD_REQUEST", undefined, undefined, {
      status,
      statusText: "Error",
      headers,
      config: {},
      data,
    });
    return err;
  };

  const missingErr = toUserFacingApiError(
    makeAxiosError(400, {
      message: "Missing required fields",
      data: { missingFields: ["nationalId", "phoneNumber", "injectedField"] },
    }),
  );
  assert.deepEqual(missingErr.missingFields, ["nationalId", "phoneNumber"]);
  assert.deepEqual(parseLandlordActivationError(missingErr), {
    kind: "missingFields",
    missingFields: ["nationalId", "phoneNumber"],
  });

  const rateErr = toUserFacingApiError(
    makeAxiosError(429, { message: "Too many requests", retryAfterSeconds: 45 }),
  );
  assert.deepEqual(parseLandlordActivationError(rateErr), {
    kind: "rateLimited",
    retryAfterSeconds: 45,
  });

  const conflictErr = toUserFacingApiError(makeAxiosError(409, { message: "Conflict" }));
  assert.equal(parseLandlordActivationError(conflictErr).kind, "conflict");

  const forbiddenErr = toUserFacingApiError(makeAxiosError(403, { message: "Not allowed" }));
  assert.equal(parseLandlordActivationError(forbiddenErr).kind, "forbidden");
});

test("SidebarAccountMenu enforces Logout before Switch Role, hides switch for single-role users, and stays <= 120 lines", () => {
  const menu = read("components/dashboard/SidebarAccountMenu.tsx");
  const lines = menu.split(/\r?\n/).length;
  assert.ok(lines <= 120, `SidebarAccountMenu.tsx must stay <= 120 lines (got ${lines})`);

  const logoutIdx = menu.indexOf("onClick={handleLogout}");
  const switchIdx = menu.indexOf("onClick={handleSwitchWorkspace}");
  assert.ok(logoutIdx > 0, "Logout item missing in SidebarAccountMenu");
  assert.ok(switchIdx > logoutIdx, "Switch Role item must appear immediately after Logout");
  assert.match(menu, /\{switchTarget && \(/);
  assert.match(menu, /getSwitchTargetWorkspace\(pathname, sessionUser\)/);
  assert.match(menu, /writeWorkspacePreference\(sessionUser\.id, switchTarget\.role\)/);
  assert.match(menu, /router\.push\(switchTarget\.href\)/);
  assert.equal(menu.includes("next/link"), false);

  const mobileSidebar = read("components/dashboard/mobile-nav/mobile-sidebar.tsx");
  assert.match(mobileSidebar, /onAfterNavigate=\{\(\) => setMobileSidebarOpen\(false\)\}/);
});

test("Protected refresh whitelist, AuthSessionGuard, login/logout hooks, activation flow, and entry points are wired cleanly", () => {
  const axiosFile = read("lib/axios.ts");
  assert.match(axiosFile, /auth\\\/landlord\\\/\(\?:plan\|activate\)/);
  assert.match(axiosFile, /!request\._skipAuthRefresh/);

  const authSessionHook = read("hooks/query/useAuthSession.ts");
  assert.match(authSessionHook, /enabled:\s*options\?\.enabled \?\? true/);
  assert.match(authSessionHook, /refetchOnWindowFocus:\s*options\?\.refetchOnWindowFocus \?\? true/);
  assert.match(authSessionHook, /skipAuthRefresh \? \{ skipAuthRefresh: true \} : undefined/);

  const guardFile = read("components/auth/AuthSessionGuard.tsx");
  assert.match(guardFile, /isAuthorizedForPath/);
  assert.match(guardFile, /resolvePostLoginRoute/);
  assert.match(guardFile, /readWorkspacePreference/);
  assert.match(guardFile, /clearWorkspacePreference/);

  const logoutHook = read("hooks/mutate/useLogout.ts");
  assert.match(logoutHook, /clearWorkspacePreference\(\)/);

  const activateHook = read("hooks/mutate/useActivateLandlordRole.ts");
  assert.match(activateHook, /queryClient\.setQueryData\(AUTH_SESSION_QUERY_KEY, result\.user\)/);
  assert.match(activateHook, /result\.outcome === "ALREADY_ACTIVE"/);
  assert.match(activateHook, /writeWorkspacePreference\(result\.user\.id, "LANDLORD"\)/);
  assert.match(activateHook, /isLandlordCacheQueryKey\(query\.queryKey\)/);
  assert.match(activateHook, /refetchType:\s*"none"/);
  assert.match(activateHook, /router\.push\("\/landlord"\)/);
  assert.equal(activateHook.includes("queryClient.clear"), false);

  const activateForm = read("components/dashboard/renter/settings/ActivateLandlordForm.tsx");
  assert.ok(activateForm.split(/\r?\n/).length <= 120, "ActivateLandlordForm.tsx should stay <= 120 lines");
  assert.match(activateForm, /useState\(false\)/); // Option A: nationalId hidden initially
  assert.match(activateForm, /parsed\.kind === "missingFields"/);
  assert.match(activateForm, /LandlordPlanSelector/);

  const settingsView = read("components/dashboard/renter/settings/RenterSettingsView.tsx");
  assert.match(settingsView, /<ActivateLandlordSection \/>/);

  const signUpWizard = read("components/platform/auth/sign-up/SignUpWizard.tsx");
  assert.match(signUpWizard, /enabled:\s*!isRenterInvite && !registrationRequest/);
  assert.match(signUpWizard, /refetchOnWindowFocus:\s*false/);
  assert.match(signUpWizard, /skipAuthRefresh:\s*true/);
  assert.match(signUpWizard, /if \(isRenterInvite\)/);
  assert.match(signUpWizard, /if \(sessionUser\)\s*\{\s*return <AuthenticatedSignUpCard user=\{sessionUser\} \/>;\s*\}/);

  const authSignUpCard = read("components/platform/auth/sign-up/AuthenticatedSignUpCard.tsx");
  assert.match(authSignUpCard, /canActivateLandlord\(user\)/);
  assert.match(authSignUpCard, /hasLandlordRole\(user\)/);
  assert.match(authSignUpCard, /alreadyLandlord \? "\/landlord" : resolvePostLoginRoute\(user\)/);

  const thirdStep = read("components/platform/auth/sign-up/ThirdStep.tsx");
  assert.match(thirdStep, /<LandlordPlanSelector/);

  // Zero HOME_SEEKER in any new Stage 2C module
  for (const rel of [
    "utils/workspace-roles.ts",
    "utils/landlord-activation.ts",
    "hooks/mutate/useActivateLandlordRole.ts",
    "components/dashboard/renter/settings/ActivateLandlordForm.tsx",
    "components/dashboard/renter/settings/ActivateLandlordSection.tsx",
    "components/platform/auth/sign-up/LandlordPlanSelector.tsx",
    "components/platform/auth/sign-up/AuthenticatedSignUpCard.tsx",
  ]) {
    assert.equal(read(rel).includes("HOME_SEEKER"), false, `${rel} must not reference HOME_SEEKER`);
  }
});

test("isLandlordCacheQueryKey invalidates only landlord caches and never renter, auth, or admin caches", () => {
  const landlordKeys = [
    ["landlord", "inquiries", { page: 1 }],
    ["landlord", "viewings", { page: 1 }],
    ["landlord-profile"],
    ["landlord-contact-visibility"],
    ["landlord-notifications", "list", { page: 1 }],
    ["landlord-dashboard-stats"],
    ["landlord-properties", "page", { page: 1 }],
    ["landlord-property", "prop-1"],
    ["landlord-leases", "list", {}],
    ["landlord-payments", "list", {}],
    ["landlord-lease-obligations", "lease-1"],
    ["landlord-renters", "list", {}],
    ["landlord-payment-destinations"],
    ["landlord-agreement-templates"],
    ["lease-agreements", "landlord", {}],
    ["renter-history", "landlord", "list", {}],
  ];
  for (const key of landlordKeys) {
    assert.equal(isLandlordCacheQueryKey(key), true, `Expected landlord key match: ${JSON.stringify(key)}`);
  }

  const nonLandlordKeys = [
    ["auth", "session"],
    ["renter", "profile"],
    ["renter-dashboard-stats"],
    ["renter-leases-live"],
    ["renter-payments-live", 1, "ALL"],
    ["renter-lease-obligations", "lease-1"],
    ["lease-agreements", "renter"],
    ["renter-history", "renter", "list", {}],
    ["admin", "overview"],
  ];
  for (const key of nonLandlordKeys) {
    assert.equal(isLandlordCacheQueryKey(key), false, `Must not match non-landlord key: ${JSON.stringify(key)}`);
  }

  // sidebar-account role normalization aligns strictly with workspace-roles
  assert.equal(
    resolveSidebarAccount({
      name: "Strict Role",
      email: "strict@urugo.rw",
      role: "RENTER",
      roles: [" LANDLORD "],
    }).roleKey,
    "renter",
  );
});

test("EN and RW translations maintain 100% key parity for common, renter, and auth", () => {
  for (const file of ["common.json", "renter.json", "auth.json"]) {
    const en = JSON.parse(read(`messages/en/${file}`));
    const rw = JSON.parse(read(`messages/rw/${file}`));
    assert.deepEqual(flattenKeys(en), flattenKeys(rw), `Key mismatch between EN and RW in ${file}`);
  }
});
