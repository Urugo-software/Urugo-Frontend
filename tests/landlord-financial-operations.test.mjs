import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  evaluateRentMonthSelection,
  generatePaymentIdempotencyKey,
} from "../utils/rent-month-selection.ts";

const rootDir = process.cwd();

test("Stage 1 landlord financial components stay <= 120 lines and avoid mock stores", () => {
  const files = [
    "components/dashboard/landlord/tenancies/TenancyObligationsSection.tsx",
    "components/dashboard/landlord/tenancies/TenancyPaymentsSection.tsx",
    "components/dashboard/landlord/tenancies/TenancyDetailView.tsx",
    "components/dashboard/landlord/payments/RecordOfflinePaymentModal.tsx",
    "components/dashboard/landlord/payments/OfflinePaymentFormFields.tsx",
    "components/dashboard/landlord/payments/RejectPaymentModal.tsx",
    "components/dashboard/landlord/payments/LandlordPaymentsView.tsx",
    "components/dashboard/landlord/payments/LandlordPaymentRow.tsx",
  ];

  for (const rel of files) {
    const src = readFileSync(path.join(rootDir, rel), "utf8");
    const lines = src.split(/\r?\n/).length;
    assert.ok(lines <= 120, `${rel} has ${lines} lines (must be <= 120)`);
    assert.equal(src.includes("useLandlordWorkspace"), false, `${rel} must not use mock store`);
  }
});

test("Tenancy detail uses authoritative obligations API instead of legacy summarizeLeasePayments", () => {
  const hookSrc = readFileSync(path.join(rootDir, "hooks/useLandlordTenancyDetail.ts"), "utf8");
  assert.match(hookSrc, /useLandlordLeaseObligations/);
  assert.equal(hookSrc.includes("summarizeLeasePayments"), false);

  const paymentsSecSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/tenancies/TenancyPaymentsSection.tsx"),
    "utf8",
  );
  assert.match(paymentsSecSrc, /authoritativeRemainingBalance/);
  assert.match(paymentsSecSrc, /coveredMonths/);
  assert.match(paymentsSecSrc, /onConfirmPayment/);
  assert.match(paymentsSecSrc, /onRequestRejectPayment/);
});

test("LandlordPaymentsView wires RejectPaymentModal and RecordOfflinePaymentModal without hardcoded reason", () => {
  const src = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/payments/LandlordPaymentsView.tsx"),
    "utf8",
  );
  assert.match(src, /RejectPaymentModal/);
  assert.match(src, /RecordOfflinePaymentModal/);
  assert.equal(src.includes("Rejected by landlord"), false);
});

test("Landlord payment mutations invalidate both payments and rent obligations caches", () => {
  const hooksSrc = readFileSync(path.join(rootDir, "hooks/query/landlord-payments.hooks.ts"), "utf8");
  assert.match(hooksSrc, /useLandlordLeaseObligations/);
  assert.match(hooksSrc, /useRecordOfflinePaymentMutation/);
  assert.match(hooksSrc, /landlordPaymentKeys\.obligationsAll/);
  assert.match(hooksSrc, /landlordPaymentKeys\.obligations\(variables\.leaseId\)/);
});

test("EN and RW landlord.tenancies.payments.statuses include all Phase 2B statuses with parity", () => {
  const en = JSON.parse(readFileSync(path.join(rootDir, "messages/en/landlord.json"), "utf8"));
  const rw = JSON.parse(readFileSync(path.join(rootDir, "messages/rw/landlord.json"), "utf8"));

  const enStatuses = Object.keys(en.tenancies.payments.statuses).sort();
  const rwStatuses = Object.keys(rw.tenancies.payments.statuses).sort();
  assert.deepEqual(enStatuses, rwStatuses);
  for (const required of ["PENDING", "CONFIRMED", "PAID", "FAILED", "CANCELLED", "REFUNDED", "REVERSED"]) {
    assert.ok(enStatuses.includes(required), `Missing status key: ${required}`);
  }
});

test("Offline payment selection enforces single-month installments, multi-month full settlement, and unique idempotency keys", () => {
  const obs = [
    { id: "jan", billingYear: 2027, billingMonth: 1, expectedAmount: 150000, amountPaid: 50000, remainingBalance: 100000, effectiveStatus: "PARTIALLY_PAID" },
    { id: "feb", billingYear: 2027, billingMonth: 2, expectedAmount: 150000, amountPaid: 0, remainingBalance: 150000, effectiveStatus: "UNPAID" },
    { id: "mar", billingYear: 2027, billingMonth: 3, expectedAmount: 150000, amountPaid: 0, remainingBalance: 150000, effectiveStatus: "OVERDUE" },
  ];

  // Multi-month with existing partial Jan balance must equal 400k and disallow partial override
  const multi = evaluateRentMonthSelection(obs, ["jan", "feb", "mar"], true, "200000");
  assert.equal(multi.canUsePartial, false);
  assert.equal(multi.effectiveAmount, 400000);
  assert.equal(multi.validationError, null);

  // Single-month installment allowed when lease allows installments
  const singlePartial = evaluateRentMonthSelection(obs, ["feb"], true, "75000");
  assert.equal(singlePartial.canUsePartial, true);
  assert.equal(singlePartial.effectiveAmount, 75000);
  assert.equal(singlePartial.validationError, null);

  // Single-month installment blocked when lease disallows installments
  const singleLocked = evaluateRentMonthSelection(obs, ["feb"], false, "75000");
  assert.equal(singleLocked.canUsePartial, false);
  assert.equal(singleLocked.effectiveAmount, 150000);

  const k1 = `off-${generatePaymentIdempotencyKey()}`;
  const k2 = `off-${generatePaymentIdempotencyKey()}`;
  assert.notEqual(k1, k2);
  assert.ok(k1.length >= 8 && k1.length <= 128);
});
