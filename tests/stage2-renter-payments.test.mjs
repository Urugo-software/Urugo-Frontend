import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  evaluateRentMonthSelection,
  formatPaymentNetworkLabel,
  isObligationSelectable,
} from "../utils/rent-month-selection.ts";

const rootDir = process.cwd();

test("Stage 2 renter payment components stay <= 120 lines and use zero mock stores", () => {
  const files = [
    "components/dashboard/renter/payments/ObligationSelectionList.tsx",
    "components/dashboard/renter/payments/PayRentReviewCard.tsx",
    "components/dashboard/renter/payments/PayRentView.tsx",
    "components/dashboard/renter/payments/RenterPaymentHistoryRow.tsx",
    "components/dashboard/renter/payments/RenterPaymentsView.tsx",
  ];
  for (const rel of files) {
    const src = readFileSync(path.join(rootDir, rel), "utf8");
    const lines = src.split(/\r?\n/).length;
    assert.ok(lines <= 120, `${rel} has ${lines} lines (must be <= 120)`);
    assert.equal(src.includes("useRenterWorkspace"), false, `${rel} must not use mock renter store`);
  }
});

test("Pending-reserved obligations cannot be selected and are never treated as paid", () => {
  const reserved = {
    id: "ob-jan",
    billingYear: 2027,
    billingMonth: 1,
    expectedAmount: 150000,
    amountPaid: 0,
    remainingBalance: 150000,
    effectiveStatus: "UNPAID",
    pendingReservedAmount: 150000,
    isReservedByPendingPayment: true,
  };
  const available = {
    id: "ob-feb",
    billingYear: 2027,
    billingMonth: 2,
    expectedAmount: 150000,
    amountPaid: 0,
    remainingBalance: 150000,
    effectiveStatus: "UNPAID",
    pendingReservedAmount: 0,
    isReservedByPendingPayment: false,
  };

  assert.equal(isObligationSelectable(reserved), false);
  assert.equal(isObligationSelectable(available), true);

  const evalOnlyReserved = evaluateRentMonthSelection([reserved, available], ["ob-jan"], true, "");
  assert.equal(evalOnlyReserved.selected.length, 0);
  assert.ok(evalOnlyReserved.validationError);

  const evalBoth = evaluateRentMonthSelection([reserved, available], ["ob-jan", "ob-feb"], true, "");
  assert.deepEqual(evalBoth.selected.map((o) => o.id), ["ob-feb"]);
  assert.equal(evalBoth.effectiveAmount, 150000);
});

test("RenterPaymentsView implements real backend pagination, multi-lease sync, and cancellation refresh", () => {
  const viewSrc = readFileSync(
    path.join(rootDir, "components/dashboard/renter/payments/RenterPaymentsView.tsx"),
    "utf8",
  );
  assert.match(viewSrc, /useRenterLeaseObligationsQuery\(activeLeaseId\)/);
  assert.match(viewSrc, /useRenterPaymentsQuery\(page, activeLeaseId, !leasesQ\.isLoading\)/);
  assert.match(viewSrc, /pagination\.pages/);
  assert.match(viewSrc, /setPage\(1\)/);
  assert.match(viewSrc, /SectionLoading/);
  assert.match(viewSrc, /SectionError/);

  const hooksSrc = readFileSync(path.join(rootDir, "hooks/query/renter-payments.hooks.ts"), "utf8");
  assert.match(hooksSrc, /\["renter-payments-live", page, leaseId \?\? "ALL"\]/);
  assert.match(hooksSrc, /invalidateQueries\(\{ queryKey: \["renter-lease-obligations"\] \}\)/);
});

test("RenterPaymentHistoryRow shows failureReason ONLY for FAILED payments and excludes private metadata", () => {
  const rowSrc = readFileSync(
    path.join(rootDir, "components/dashboard/renter/payments/RenterPaymentHistoryRow.tsx"),
    "utf8",
  );
  assert.match(rowSrc, /payment\.status === "FAILED" && Boolean\(payment\.failureReason\)/);
  assert.match(rowSrc, /EXPIRED/);
  assert.equal(rowSrc.includes("payment.notes"), false);
  assert.equal(rowSrc.includes("payment.transactionId"), false);
});

test("PayRentReviewCard displays masked verified destination and fallback without provider checkout", () => {
  const reviewSrc = readFileSync(
    path.join(rootDir, "components/dashboard/renter/payments/PayRentReviewCard.tsx"),
    "utf8",
  );
  const enRenter = JSON.parse(readFileSync(path.join(rootDir, "messages/en/renter.json"), "utf8"));
  assert.match(reviewSrc, /verifiedDestination\.maskedPhone/);
  assert.match(reviewSrc, /t\("verifiedDestinationTitle"\)/);
  assert.match(reviewSrc, /t\("noVerifiedDestination"\)/);
  assert.match(reviewSrc, /t\("verifiedDestinationNote"\)/);
  assert.match(enRenter.payments.payRentLive.verifiedDestinationTitle, /Landlord Verified Default Destination/);
  assert.match(enRenter.payments.payRentLive.noVerifiedDestination, /not yet verified a default Mobile Money destination/);
  assert.match(enRenter.payments.payRentLive.verifiedDestinationNote, /does not initiate an automatic Mobile Money charge/);

  assert.equal(formatPaymentNetworkLabel("MTN_MOMO"), "MTN Mobile Money");
  assert.equal(formatPaymentNetworkLabel("AIRTEL_MONEY"), "Airtel Money");
});
