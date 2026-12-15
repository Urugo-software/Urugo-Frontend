import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { formatDateTimeLocalized } from "../i18n/formatting.ts";

const rootDir = process.cwd();

test("formatDateTimeLocalized formats Kigali date-times in EN and RW and handles invalid inputs", () => {
  const en = formatDateTimeLocalized("2026-12-15T10:30:00.000Z", "en");
  const rw = formatDateTimeLocalized("2026-12-15T10:30:00.000Z", "rw");
  assert.match(en, /15\s+Dec\s+2026,\s+12:30/);
  assert.equal(rw, "15 Uku 2026, 12:30");
  assert.equal(formatDateTimeLocalized("invalid-date", "en"), "invalid-date");
});

test("Stage A: PayRentView resolves the lease from the URL, remounts the flow per lease and rotates idempotencyKey on payload changes", () => {
  const viewSrc = readFileSync(path.join(rootDir, "components/dashboard/renter/payments/PayRentView.tsx"), "utf8");
  const flowSrc = readFileSync(path.join(rootDir, "components/dashboard/renter/payments/PayRentFlow.tsx"), "utf8");
  const hookSrc = readFileSync(path.join(rootDir, "hooks/useRenterLeaseParam.ts"), "utf8");
  assert.match(hookSrc, /useSearchParams/);
  assert.match(hookSrc, /\.get\("leaseId"\)/);
  assert.match(hookSrc, /router\.replace/);
  assert.match(viewSrc, /useRenterLeaseParam/);
  assert.match(viewSrc, /<PayRentFlow key=\{activeLeaseId\}/);
  assert.match(flowSrc, /rotateKey\(\)/);
  assert.match(flowSrc, /<PayRentHeader leaseId=\{activeLeaseId\} \/>/);
  assert.match(flowSrc, /setSelectedIds\(next\)/);
  assert.equal(/setSelectedIds\(\(prev\)/.test(flowSrc), false);
});

test("Stage A: RenterPaymentsView handles obligations loading/error explicitly and preserves leaseId on navigation", () => {
  const src = readFileSync(path.join(rootDir, "components/dashboard/renter/payments/RenterPaymentsView.tsx"), "utf8");
  assert.match(src, /useRenterLeaseParam/);
  assert.match(src, /leasesQ\.isError \|\| obligationsQ\.isError \|\| paymentsQ\.isError/);
  assert.match(src, /isObligationsPending/);
  assert.match(src, /\/renter\/payments\/pay-rent\?leaseId=/);

  const summarySrc = readFileSync(
    path.join(rootDir, "components/dashboard/renter/overview/RenterFinancialSummarySection.tsx"),
    "utf8",
  );
  assert.match(summarySrc, /\/renter\/payments\?leaseId=/);
});

test("Stage A: expiry timestamps and failureReason are wired cleanly on renter and landlord views", () => {
  const submittedSrc = readFileSync(
    path.join(rootDir, "components/dashboard/renter/payments/PayRentSubmittedCard.tsx"),
    "utf8",
  );
  assert.equal(submittedSrc.includes('"use client"'), false);
  assert.match(submittedSrc, /payment\.status === "PENDING" && payment\.expiresAt/);
  assert.match(submittedSrc, /formatDateTimeLocalized/);

  const obListSrc = readFileSync(
    path.join(rootDir, "components/dashboard/renter/payments/ObligationSelectionList.tsx"),
    "utf8",
  );
  assert.match(obListSrc, /ob\.pendingPaymentExpiresAt/);
  assert.match(obListSrc, /formatDateTimeLocalized/);

  const landlordRowSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/payments/LandlordPaymentRow.tsx"),
    "utf8",
  );
  assert.match(landlordRowSrc, /payment\.status === "PENDING" && Boolean\(payment\.expiresAt\)/);
  assert.match(landlordRowSrc, /payment\.status === "EXPIRED" && Boolean\(payment\.expiredAt\)/);
  assert.match(landlordRowSrc, /payment\.status === "FAILED" && Boolean\(payment\.failureReason\)/);
  assert.match(landlordRowSrc, /formatDateTimeLocalized/);
});

test("Stage A: obligation API clients use bounded multi-page retrieval matching backend MAX_LIMIT=50", () => {
  const renterApiSrc = readFileSync(path.join(rootDir, "lib/api/renter-payments.api.ts"), "utf8");
  const landlordApiSrc = readFileSync(path.join(rootDir, "lib/api/landlord-payments.api.ts"), "utf8");
  assert.match(renterApiSrc, /export const OBLIGATION_PAGE_LIMIT = 50/);
  assert.match(renterApiSrc, /export const MAX_OBLIGATION_FETCH_PAGES = 20/);
  assert.match(renterApiSrc, /export async function fetchAllLeaseObligations/);
  assert.match(renterApiSrc, /expiresAt\?: string \| null/);
  assert.match(landlordApiSrc, /fetchAllLeaseObligations/);
  assert.equal(landlordApiSrc.includes("limit: 100"), false);
  assert.match(landlordApiSrc, /expiresAt\?: string \| null/);
  assert.match(landlordApiSrc, /expiredAt\?: string \| null/);
});
