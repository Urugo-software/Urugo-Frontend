import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  addMonthsToIsoDate,
  ALLOWED_LANDLORD_LEASE_TRANSITIONS,
  canExtendLeaseStatus,
  formatLeasePropertyLocation,
  getAgreementStatusTone,
  getAvailableTenancyTransitions,
  getLeaseStatusTone,
  getMinimumExtensionDateIso,
  getPaymentStatusTone,
  isClosingLeaseTransition,
  isReservingLeaseStatus,
  pairUnitsWithLeases,
  summarizeLeasePayments,
  summarizePropertyLeaseMetrics,
} from "../utils/landlord-tenancies.ts";

test("lease lifecycle transitions mirror backend transition rules strictly", () => {
  assert.deepEqual(getAvailableTenancyTransitions("PENDING"), ["ACTIVE", "INACTIVE"]);
  assert.deepEqual(getAvailableTenancyTransitions("ACTIVE"), ["GRACE_PERIOD", "TERMINATED", "INACTIVE"]);
  assert.deepEqual(getAvailableTenancyTransitions("GRACE_PERIOD"), ["ACTIVE", "TERMINATED", "EXPIRED"]);
  assert.deepEqual(getAvailableTenancyTransitions("INACTIVE"), ["PENDING"]);
  assert.deepEqual(getAvailableTenancyTransitions("TERMINATED"), []);
  assert.deepEqual(getAvailableTenancyTransitions("EXPIRED"), []);
  assert.equal(Object.keys(ALLOWED_LANDLORD_LEASE_TRANSITIONS).length, 6);

  assert.equal(isReservingLeaseStatus("PENDING"), true);
  assert.equal(isReservingLeaseStatus("ACTIVE"), true);
  assert.equal(isReservingLeaseStatus("GRACE_PERIOD"), true);
  assert.equal(isReservingLeaseStatus("TERMINATED"), false);
  assert.equal(isClosingLeaseTransition("TERMINATED"), true);
  assert.equal(isClosingLeaseTransition("ACTIVE"), false);
  assert.equal(getLeaseStatusTone("ACTIVE"), "success");
  assert.equal(getPaymentStatusTone("OVERDUE"), "danger");
  assert.equal(getAgreementStatusTone("APPROVED"), "success");
  assert.equal(getAgreementStatusTone("CHANGES_REQUESTED"), "warning");
});

test("lease extension helpers enforce extendable statuses and minimum future dates", () => {
  assert.equal(canExtendLeaseStatus("PENDING"), true);
  assert.equal(canExtendLeaseStatus("ACTIVE"), true);
  assert.equal(canExtendLeaseStatus("GRACE_PERIOD"), true);
  assert.equal(canExtendLeaseStatus("EXPIRED"), true);
  assert.equal(canExtendLeaseStatus("TERMINATED"), false);
  assert.equal(canExtendLeaseStatus("INACTIVE"), false);

  assert.equal(addMonthsToIsoDate("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonthsToIsoDate("2026-06-15", 6), "2026-12-15");

  const fixedNow = new Date("2026-12-08T10:00:00.000Z");
  assert.equal(
    getMinimumExtensionDateIso(
      { status: "EXPIRED", startDate: "2025-01-01", endDate: "2026-01-01" },
      fixedNow,
    ),
    "2026-12-09",
  );
  assert.equal(
    getMinimumExtensionDateIso(
      { status: "GRACE_PERIOD", startDate: "2025-01-01", endDate: "2026-01-01" },
      fixedNow,
    ),
    "2026-12-09",
  );
  assert.equal(
    getMinimumExtensionDateIso(
      { status: "ACTIVE", startDate: "2026-01-01", endDate: "2027-02-01" },
      fixedNow,
    ),
    "2027-02-02",
  );
});

test("pairUnitsWithLeases and summarizePropertyLeaseMetrics compute accurate multi-unit and standalone occupancy", () => {
  const units = [
    { id: "u-1", isActive: true },
    { id: "u-2", isActive: true },
    { id: "u-3", isActive: false },
  ];
  const leases = [
    { id: "l-1", unitId: "u-1", status: "ACTIVE", monthlyRent: 350000 },
    { id: "l-old", unitId: "u-1", status: "TERMINATED", monthlyRent: 300000 },
    { id: "l-2", unitId: "u-2", status: "EXPIRED", monthlyRent: 280000 },
  ];

  const rows = pairUnitsWithLeases(units, leases);
  assert.equal(rows[0].activeLease?.id, "l-1");
  assert.equal(rows[0].historicalCount, 1);
  assert.equal(rows[1].activeLease, null);
  assert.equal(rows[1].historicalCount, 1);
  assert.equal(rows[2].activeLease, null);

  const multiMetrics = summarizePropertyLeaseMetrics(rows, leases, true);
  assert.deepEqual(multiMetrics, {
    totalUnits: 3,
    occupiedUnits: 1,
    vacantUnits: 1,
    inactiveUnits: 1,
    occupancyPct: 33,
    monthlyRentRollRwf: 350000,
  });

  const standaloneMetrics = summarizePropertyLeaseMetrics(
    [],
    [{ id: "l-s", unitId: null, status: "PENDING", monthlyRent: 500000 }],
    false,
  );
  assert.deepEqual(standaloneMetrics, {
    totalUnits: 1,
    occupiedUnits: 1,
    vacantUnits: 0,
    inactiveUnits: 0,
    occupancyPct: 100,
    monthlyRentRollRwf: 500000,
  });
});

test("summarizeLeasePayments aggregates paid, pending, overdue, and penalties accurately", () => {
  const summary = summarizeLeasePayments([
    { amount: 300000, penaltyAmount: 0, status: "PAID" },
    { amount: 300000, penaltyAmount: 15000, status: "OVERDUE" },
    { amount: 150000, penaltyAmount: 0, status: "PENDING" },
  ]);
  assert.deepEqual(summary, {
    totalCount: 3,
    paidCount: 1,
    pendingCount: 1,
    overdueCount: 1,
    totalPaidRwf: 300000,
    totalOutstandingRwf: 465000,
  });
  assert.equal(
    formatLeasePropertyLocation({ address: "KG 10 St", district: "Gasabo", city: "Kigali" }),
    "KG 10 St, Gasabo, Kigali",
  );
});

test("tenancies pages and components use zero mock stores, zero renewal mocks, and stay <= 120 lines", async () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const tenanciesPage = await readFile(path.join(root, "app/(dashboard)/landlord/tenancies/page.tsx"), "utf8");
  const detailPage = await readFile(path.join(root, "app/(dashboard)/landlord/tenancies/[id]/page.tsx"), "utf8");
  assert.doesNotMatch(tenanciesPage, /mockLandlordRenters|mockLandlordProperties|useLandlordWorkspace/);
  assert.match(detailPage, /leaseId=\{id\}/);

  const collectTsx = async (dir) => {
    const entries = await readdir(dir, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) files.push(...(await collectTsx(full)));
      else if (entry.name.endsWith(".tsx")) files.push(full);
    }
    return files;
  };

  const tsxFiles = await collectTsx(path.join(root, "components/dashboard/landlord/tenancies"));
  assert.ok(tsxFiles.length >= 10);
  for (const file of tsxFiles) {
    const content = await readFile(file, "utf8");
    const lines = content.split(/\r?\n/).length;
    assert.ok(lines <= 120, `${path.basename(file)} has ${lines} lines (limit 120)`);
    assert.doesNotMatch(
      content,
      /useLandlordWorkspace|useLandlordProperties|mockLandlordRenters|mockLandlordProperties|renewTenancy/,
      `${path.basename(file)} still references mock workspace or renewal logic`,
    );
  }
});

test("tenancies pages and components enforce strict Server-first boundaries", async () => {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const portfolioPage = await readFile(path.join(root, "app/(dashboard)/landlord/tenancies/page.tsx"), "utf8");
  const detailPage = await readFile(path.join(root, "app/(dashboard)/landlord/tenancies/[id]/page.tsx"), "utf8");
  const portfolioHeader = await readFile(
    path.join(root, "components/dashboard/landlord/tenancies/TenanciesPortfolioHeader.tsx"),
    "utf8",
  );

  const isClientFile = (src) => /^['"]use client['"]\s*;?/.test(src.trimStart());
  assert.equal(isClientFile(portfolioPage), false, "tenancies/page.tsx must be a Server Component");
  assert.equal(isClientFile(detailPage), false, "tenancies/[id]/page.tsx must be a Server Component");
  assert.equal(isClientFile(portfolioHeader), false, "TenanciesPortfolioHeader.tsx must be a Server Component");
  assert.match(portfolioHeader, /from\s+["']next-intl\/server["']/);

  const collectTsx = async (dir) => {
    const entries = await readdir(dir, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) files.push(...(await collectTsx(full)));
      else if (entry.name.endsWith(".tsx")) files.push(full);
    }
    return files;
  };

  const tsxFiles = await collectTsx(path.join(root, "components/dashboard/landlord/tenancies"));
  const clientFiles = [];
  for (const file of tsxFiles) {
    const content = await readFile(file, "utf8");
    if (isClientFile(content)) {
      clientFiles.push(path.relative(path.join(root, "components/dashboard/landlord/tenancies"), file).replace(/\\/g, "/"));
    }
  }

  assert.deepEqual(
    clientFiles.sort(),
    ["TenanciesPortfolioView.tsx", "TenancyDetailView.tsx", "property-view/PropertyTenanciesView.tsx"],
    "Only the 3 browser-authenticated interactive entry islands may declare 'use client'",
  );

  const portfolioToolbar = await readFile(
    path.join(root, "components/dashboard/landlord/tenancies/TenanciesPortfolioToolbar.tsx"),
    "utf8",
  );
  const portfolioView = await readFile(
    path.join(root, "components/dashboard/landlord/tenancies/TenanciesPortfolioView.tsx"),
    "utf8",
  );
  assert.doesNotMatch(portfolioToolbar, /ViewModeToggle|viewMode/);
  assert.match(portfolioView, /from\s+["']@\/components\/shared\/Pagination["']/);
});

test("EN and RW landlord.tenancies translation keys are in full parity", async () => {
  const en = JSON.parse(await readFile(new URL("../messages/en/landlord.json", import.meta.url), "utf8"));
  const rw = JSON.parse(await readFile(new URL("../messages/rw/landlord.json", import.meta.url), "utf8"));
  const flatten = (obj, prefix = "") =>
    Object.entries(obj).flatMap(([k, v]) => {
      const key = prefix ? `${prefix}.${k}` : k;
      return v && typeof v === "object" && !Array.isArray(v) ? flatten(v, key) : [key];
    });
  assert.deepEqual(flatten(en.tenancies).sort(), flatten(rw.tenancies).sort());
});
