import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const candidate = path.join(repoRoot, specifier.slice(2));
      const withExt = path.extname(candidate) ? candidate : `${candidate}.ts`;
      return nextResolve(pathToFileURL(withExt).href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { default: api } = await import("../lib/axios.ts");
const { publicContentApi } = await import("../lib/api/public-content.api.ts");
import {
  ANNOUNCEMENT_TARGET_GROUPS,
  VALID_ANNOUNCEMENT_TARGET_KEYS,
  doesAnnouncementMatchPath,
  toggleAnnouncementTarget,
  validateAnnouncementTargets,
} from "../lib/announcement-targets.ts";

test("publicContentApi calls GET /api/public/content and unwraps data", async () => {
  const previous = api.defaults.adapter;
  const calls = [];
  api.defaults.adapter = async (config) => {
    calls.push(`${(config.method ?? "").toUpperCase()} ${config.url}`);
    return {
      status: 200,
      statusText: "OK",
      headers: {},
      config,
      data: {
        data: {
          announcement: {
            enabled: true,
            title: "Notice",
            message: "Maintenance tonight",
            ctaLabel: "Details",
            ctaHref: "/features",
            targets: ["public:all"],
          },
          supportContacts: {
            supportPhone: "+250788000000",
            supportEmail: "help@urugo.rw",
          },
        },
      },
    };
  };

  try {
    const result = await publicContentApi.getContent();
    assert.deepEqual(calls, ["GET /api/public/content"]);
    assert.equal(result.announcement?.title, "Notice");
    assert.deepEqual(result.announcement?.targets, ["public:all"]);
  } finally {
    api.defaults.adapter = previous;
  }
});

test("group targeting covers current and future pages inside each group", () => {
  // Public group
  assert.equal(doesAnnouncementMatchPath(["public:all"], "/"), true);
  assert.equal(doesAnnouncementMatchPath(["public:all"], "/properties"), true);
  assert.equal(doesAnnouncementMatchPath(["public:all"], "/properties/abc-123"), true);
  assert.equal(doesAnnouncementMatchPath(["public:all"], "/future-public-page"), true);
  assert.equal(doesAnnouncementMatchPath(["public:all"], "/renter"), false);
  assert.equal(doesAnnouncementMatchPath(["public:all"], "/landlord"), false);
  assert.equal(doesAnnouncementMatchPath(["public:all"], "/admin"), false);

  // Renter group
  assert.equal(doesAnnouncementMatchPath(["renter:all"], "/renter"), true);
  assert.equal(doesAnnouncementMatchPath(["renter:all"], "/renter/payments/pay-rent"), true);
  assert.equal(doesAnnouncementMatchPath(["renter:all"], "/renter/future-feature"), true);
  assert.equal(doesAnnouncementMatchPath(["renter:all"], "/landlord"), false);
  assert.equal(doesAnnouncementMatchPath(["renter:all"], "/"), false);
  assert.equal(doesAnnouncementMatchPath(["renter:all"], "/admin/users"), false);

  // Landlord group
  assert.equal(doesAnnouncementMatchPath(["landlord:all"], "/landlord"), true);
  assert.equal(doesAnnouncementMatchPath(["landlord:all"], "/landlord/properties/123/edit"), true);
  assert.equal(doesAnnouncementMatchPath(["landlord:all"], "/landlord/future-tool"), true);
  assert.equal(doesAnnouncementMatchPath(["landlord:all"], "/renter"), false);
  assert.equal(doesAnnouncementMatchPath(["landlord:all"], "/properties"), false);
  assert.equal(doesAnnouncementMatchPath(["landlord:all"], "/admin/public-content"), false);
});

test("individual page targeting and hard admin exclusion work accurately", () => {
  // Exact match for root/overview pages
  assert.equal(doesAnnouncementMatchPath(["public:/"], "/"), true);
  assert.equal(doesAnnouncementMatchPath(["public:/"], "/properties"), false);
  assert.equal(doesAnnouncementMatchPath(["renter:/renter"], "/renter"), true);
  assert.equal(doesAnnouncementMatchPath(["renter:/renter"], "/renter/lease"), false);
  assert.equal(doesAnnouncementMatchPath(["landlord:/landlord"], "/landlord"), true);
  assert.equal(doesAnnouncementMatchPath(["landlord:/landlord"], "/landlord/payments"), false);

  // Nested subroutes under individual pages
  assert.equal(doesAnnouncementMatchPath(["public:/properties"], "/properties/99"), true);
  assert.equal(doesAnnouncementMatchPath(["renter:/renter/payments"], "/renter/payments/pay-rent"), true);
  assert.equal(doesAnnouncementMatchPath(["landlord:/landlord/agreements"], "/landlord/agreements/1/edit"), true);

  // Query strings & trailing slashes
  assert.equal(doesAnnouncementMatchPath(["renter:/renter/lease"], "/renter/lease/?tab=docs"), true);

  // Empty or invalid targets never match
  assert.equal(doesAnnouncementMatchPath([], "/"), false);
  assert.equal(doesAnnouncementMatchPath(null, "/"), false);
  assert.equal(doesAnnouncementMatchPath(["admin:all", "admin:/admin"], "/admin"), false);
  assert.equal(doesAnnouncementMatchPath(["admin:/admin/users"], "/admin/users"), false);

  // No admin key exists anywhere in the catalog
  for (const key of VALID_ANNOUNCEMENT_TARGET_KEYS) {
    assert.equal(key.startsWith("admin:"), false, `Unexpected admin key: ${key}`);
  }
  assert.equal(ANNOUNCEMENT_TARGET_GROUPS.length, 3);
});

test("toggleAnnouncementTarget and validateAnnouncementTargets behave cleanly", () => {
  assert.deepEqual(
    toggleAnnouncementTarget(["public:/", "renter:/renter/lease"], "public:all"),
    ["renter:/renter/lease", "public:all"],
  );
  assert.deepEqual(toggleAnnouncementTarget(["public:all"], "public:/"), ["public:all"]);
  assert.deepEqual(toggleAnnouncementTarget(["public:all"], "public:all"), []);
  assert.deepEqual(toggleAnnouncementTarget([], "renter:/renter/payments"), ["renter:/renter/payments"]);

  assert.equal(validateAnnouncementTargets(true, []), false);
  assert.equal(validateAnnouncementTargets(false, []), true);
  assert.equal(validateAnnouncementTargets(true, ["public:all"]), true);
  assert.equal(validateAnnouncementTargets(true, ["admin:all"]), false);
});

test("banner component and layout mounts satisfy placement, contrast, and single-icon requirements", () => {
  const bannerSrc = readFileSync(
    new URL("../components/shared/PublicAnnouncementBanner.tsx", import.meta.url),
    "utf8",
  );
  const platformLayoutSrc = readFileSync(
    new URL("../app/(platform)/layout.tsx", import.meta.url),
    "utf8",
  );
  const dashboardLayoutSrc = readFileSync(
    new URL("../app/(dashboard)/layout.tsx", import.meta.url),
    "utf8",
  );
  const adminLayoutSrc = readFileSync(
    new URL("../app/(dashboard)/admin/layout.tsx", import.meta.url),
    "utf8",
  );

  assert.match(bannerSrc, /bg-amber-700 text-white/);
  assert.match(bannerSrc, /import \{ Megaphone \} from "lucide-react"/);
  assert.doesNotMatch(bannerSrc, /ExternalLink|ArrowRight|ChevronRight/);
  assert.match(platformLayoutSrc, /<PublicAnnouncementBanner \/>[\s\S]*<NavbarWrapper \/>/);
  assert.match(dashboardLayoutSrc, /<PublicAnnouncementBanner \/>[\s\S]*<DashboardHeader \/>/);
  assert.doesNotMatch(adminLayoutSrc, /PublicAnnouncementBanner/);
});
