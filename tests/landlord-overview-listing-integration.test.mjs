import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { summarizeListingOverviewMetrics } from "../utils/landlord-metrics.ts";

const rootDir = process.cwd();
const read = (rel) => readFileSync(path.join(rootDir, rel), "utf8");

function flattenKeys(obj, prefix = "") {
  const map = new Map();
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      for (const [childKey, childVal] of flattenKeys(v, full)) {
        map.set(childKey, childVal);
      }
    } else {
      assert.equal(typeof v, "string", `Expected string for key ${full}`);
      assert.ok(v.trim().length > 0, `Empty translation for key ${full}`);
      map.set(full, v);
    }
  }
  return map;
}

function placeholders(template) {
  return [...new Set([...template.matchAll(/\{([a-zA-Z0-9_]+)(?:,|\})/g)].map((m) => m[1]))].sort();
}

test("summarizeListingOverviewMetrics aggregates real listing statuses and API totals safely", () => {
  const result = summarizeListingOverviewMetrics({
    properties: [
      { listingStatus: "Published" },
      { listingStatus: "Published" },
      { listingStatus: "Draft" },
      { listingStatus: "Paused" },
      { listingStatus: "Rented" },
      { listingStatus: "Archived" },
      { occupancyStatus: "Occupied" },
      { occupancyStatus: "Vacant" },
    ],
    totalInquiries: 14,
    pendingInquiries: 5,
    totalViewings: 9,
    pendingViewings: 3,
    confirmedViewings: 4,
  });

  assert.deepEqual(result, {
    totalListings: 8,
    publishedListings: 2,
    draftListings: 2,
    pausedListings: 1,
    rentedListings: 2,
    archivedListings: 1,
    totalInquiries: 14,
    pendingInquiries: 5,
    totalViewings: 9,
    pendingViewings: 3,
    confirmedViewings: 4,
  });

  const empty = summarizeListingOverviewMetrics({
    properties: [],
    totalInquiries: -3,
    pendingInquiries: Number.NaN,
    totalViewings: 0,
    pendingViewings: -1,
    confirmedViewings: 2.9,
  });

  assert.deepEqual(empty, {
    totalListings: 0,
    publishedListings: 0,
    draftListings: 0,
    pausedListings: 0,
    rentedListings: 0,
    archivedListings: 0,
    totalInquiries: 0,
    pendingInquiries: 0,
    totalViewings: 0,
    pendingViewings: 0,
    confirmedViewings: 2,
  });
});

test("LandlordOverviewDashboard wires real session, managed stats, and listing overview hooks without mock stores", () => {
  const dashboardSrc = read("components/dashboard/landlord/overview/LandlordOverviewDashboard.tsx");
  assert.match(dashboardSrc, /useAuthSession/);
  assert.match(dashboardSrc, /toLandlordServiceMode/);
  assert.match(dashboardSrc, /useLandlordDashboardStats\(isManaged\)/);
  assert.match(dashboardSrc, /useLandlordListingOverview\(isListingOnly\)/);
  assert.match(dashboardSrc, /SectionLoading/);
  assert.match(dashboardSrc, /SectionError/);
  assert.equal(dashboardSrc.includes("useLandlordWorkspace"), false);
  assert.equal(dashboardSrc.includes("useLandlordProperties"), false);
  assert.equal(dashboardSrc.includes("computeListingOnlyStats"), false);
  assert.equal(dashboardSrc.includes("profile.fullName"), false);

  const hooksSrc = read("hooks/query/landlord-dashboard.hooks.ts");
  assert.match(hooksSrc, /useLandlordPropertyCollection\(enabled\)/);
  assert.match(hooksSrc, /useLandlordInquiries\(\{ page: 1, limit: 3 \}, enabled\)/);
  assert.match(hooksSrc, /useLandlordInquiries\(\s*\{ page: 1, limit: 1, status: "NEW" \},\s*enabled/s);
  assert.match(hooksSrc, /useLandlordViewings\(\s*\{ page: 1, limit: 3 \},\s*\{ enabled \}/s);
  assert.match(hooksSrc, /useLandlordViewings\(\s*\{ page: 1, limit: 1, status: "Pending" \},\s*\{ enabled \}/s);
  assert.match(hooksSrc, /useLandlordViewings\(\s*\{ page: 1, limit: 1, status: "Confirmed" \},\s*\{ enabled \}/s);
});

test("Listing overview panels remove seed/mock data, avoid unnecessary 'use client', and stay <= 120 lines", () => {
  const overviewFiles = [
    "components/dashboard/landlord/overview/LandlordOverviewDashboard.tsx",
    "components/dashboard/landlord/overview/LandlordGreetingHeader.tsx",
    "components/dashboard/landlord/overview/ListingOverviewPanels.tsx",
    "components/dashboard/landlord/overview/ListingRecentInquiriesCard.tsx",
    "components/dashboard/landlord/overview/ListingViewingRequestsCard.tsx",
    "components/dashboard/landlord/overview/ListingVisibilityCard.tsx",
  ];

  for (const rel of overviewFiles) {
    const src = read(rel);
    const lines = src.split(/\r?\n/).length;
    assert.ok(lines <= 120, `${rel} has ${lines} lines (must be <= 120)`);
    assert.equal(src.includes("useLandlordWorkspace"), false, `${rel} must not use useLandlordWorkspace`);
    assert.equal(src.includes("useLandlordProperties"), false, `${rel} must not use mock useLandlordProperties`);
    assert.equal(src.includes("SEED_INQUIRY_IDS"), false, `${rel} must not contain SEED_INQUIRY_IDS`);
    assert.equal(src.includes("landlord.seed.inquiries"), false, `${rel} must not reference seed inquiry translations`);
  }

  const purePresentationalFiles = [
    "components/dashboard/landlord/overview/LandlordGreetingHeader.tsx",
    "components/dashboard/landlord/overview/ListingOverviewPanels.tsx",
    "components/dashboard/landlord/overview/ListingRecentInquiriesCard.tsx",
    "components/dashboard/landlord/overview/ListingViewingRequestsCard.tsx",
    "components/dashboard/landlord/overview/ListingVisibilityCard.tsx",
  ];
  for (const rel of purePresentationalFiles) {
    const src = read(rel);
    assert.equal(
      /^['"]use client['"]/.test(src.trimStart()),
      false,
      `${rel} should not declare unnecessary 'use client'`,
    );
  }

  const inquiriesCard = read("components/dashboard/landlord/overview/ListingRecentInquiriesCard.tsx");
  assert.match(inquiriesCard, /LandlordInquiryItem/);
  assert.match(inquiriesCard, /SectionError/);

  const viewingsCard = read("components/dashboard/landlord/overview/ListingViewingRequestsCard.tsx");
  assert.match(viewingsCard, /ViewingRequest/);
  assert.match(viewingsCard, /SectionError/);
});

test("EN and RW landlord overview translation keys and placeholders stay in 100% parity", () => {
  const en = JSON.parse(read("messages/en/landlord.json"));
  const rw = JSON.parse(read("messages/rw/landlord.json"));

  const enMap = flattenKeys(en.overview);
  const rwMap = flattenKeys(rw.overview);

  assert.deepEqual([...enMap.keys()].sort(), [...rwMap.keys()].sort());
  for (const [key, enValue] of enMap.entries()) {
    assert.deepEqual(
      placeholders(rwMap.get(key)),
      placeholders(enValue),
      `Placeholder mismatch at landlord.overview.${key}`,
    );
  }

  for (const requiredKey of [
    "listingLoading",
    "listingLoadError",
    "kpis.totalListings",
    "kpis.totalListingsHelper",
    "kpis.loadErrorHelper",
    "listingPanels.inquiriesError",
    "listingPanels.viewingsError",
    "listingPanels.visibilityError",
  ]) {
    assert.ok(enMap.has(requiredKey), `Missing EN key overview.${requiredKey}`);
    assert.ok(rwMap.has(requiredKey), `Missing RW key overview.${requiredKey}`);
  }
});
