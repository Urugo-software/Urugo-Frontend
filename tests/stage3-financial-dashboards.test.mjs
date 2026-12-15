import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const rootDir = process.cwd();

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

test("Stage 3 dashboard components stay <= 120 lines and wire real backend APIs without mocked financial stats", () => {
  const files = [
    "components/dashboard/landlord/overview/LandlordOverviewDashboard.tsx",
    "components/dashboard/landlord/overview/LandlordRecentFinancialActivityCard.tsx",
    "components/dashboard/renter/overview/RenterOverviewDashboard.tsx",
    "components/dashboard/renter/overview/RenterFinancialSummarySection.tsx",
    "components/dashboard/renter/overview/RenterRecentPaymentActivityCard.tsx",
  ];

  for (const rel of files) {
    const src = readFileSync(path.join(rootDir, rel), "utf8");
    const lines = src.split(/\r?\n/).length;
    assert.ok(lines <= 120, `${rel} has ${lines} lines (must be <= 120)`);
  }

  const landlordSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/overview/LandlordOverviewDashboard.tsx"),
    "utf8",
  );
  assert.match(landlordSrc, /useLandlordDashboardStats/);
  assert.match(landlordSrc, /SectionLoading/);
  assert.match(landlordSrc, /SectionError/);
  assert.equal(landlordSrc.includes("mockMonthlyCollectionHistory"), false);
  assert.equal(landlordSrc.includes("mockRecentActivities"), false);

  const renterSrc = readFileSync(
    path.join(rootDir, "components/dashboard/renter/overview/RenterOverviewDashboard.tsx"),
    "utf8",
  );
  assert.match(renterSrc, /useRenterDashboardStatsQuery/);
  assert.match(renterSrc, /SectionLoading/);
  assert.match(renterSrc, /SectionError/);
  assert.equal(renterSrc.includes("summarizeRenterPayments"), false);
  assert.equal(renterSrc.includes("s.payments"), false);
});

test("Stage 3 EN and RW translation keys for landlord and renter overview.financials are in 100% parity", () => {
  const enLandlord = JSON.parse(readFileSync(path.join(rootDir, "messages/en/landlord.json"), "utf8"));
  const rwLandlord = JSON.parse(readFileSync(path.join(rootDir, "messages/rw/landlord.json"), "utf8"));
  assert.deepEqual(
    flattenKeys(enLandlord.overview.financials),
    flattenKeys(rwLandlord.overview.financials),
  );

  const enRenter = JSON.parse(readFileSync(path.join(rootDir, "messages/en/renter.json"), "utf8"));
  const rwRenter = JSON.parse(readFileSync(path.join(rootDir, "messages/rw/renter.json"), "utf8"));
  assert.deepEqual(
    flattenKeys(enRenter.overview.financials),
    flattenKeys(rwRenter.overview.financials),
  );
});

test("Stage 3 dashboard caches are invalidated on payment mutations and dead mock payment files are removed", () => {
  const landlordHooks = readFileSync(
    path.join(rootDir, "hooks/query/landlord-payments.hooks.ts"),
    "utf8",
  );
  assert.match(landlordHooks, /landlordDashboardKeys\.stats/);

  const renterHooks = readFileSync(
    path.join(rootDir, "hooks/query/renter-payments.hooks.ts"),
    "utf8",
  );
  assert.match(renterHooks, /renter-dashboard-stats/);

  const removed = [
    "components/dashboard/renter/payments/PayRentModal.tsx",
    "components/dashboard/renter/payments/PaymentHistoryTable.tsx",
    "components/dashboard/renter/payments/PaymentReceiptModal.tsx",
    "components/dashboard/renter/overview/RenterRentSummaryCard.tsx",
  ];
  for (const rel of removed) {
    assert.equal(existsSync(path.join(rootDir, rel)), false, `${rel} should be removed`);
  }

  const mutationsSrc = readFileSync(path.join(rootDir, "hooks/mutate/useRenterMutations.ts"), "utf8");
  assert.equal(mutationsSrc.includes("usePayRent"), false);
});
