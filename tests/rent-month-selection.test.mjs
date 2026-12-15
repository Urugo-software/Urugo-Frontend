import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  evaluateRentMonthSelection,
  formatBillingMonth,
  isObligationSelectable,
} from "../utils/rent-month-selection.ts";

const rootDir = process.cwd();

const sampleObligations = [
  {
    id: "ob-jan",
    billingYear: 2027,
    billingMonth: 1,
    expectedAmount: 150000,
    amountPaid: 50000,
    remainingBalance: 100000,
    effectiveStatus: "PARTIALLY_PAID",
  },
  {
    id: "ob-feb",
    billingYear: 2027,
    billingMonth: 2,
    expectedAmount: 150000,
    amountPaid: 0,
    remainingBalance: 150000,
    effectiveStatus: "UNPAID",
  },
  {
    id: "ob-mar",
    billingYear: 2027,
    billingMonth: 3,
    expectedAmount: 150000,
    amountPaid: 0,
    remainingBalance: 150000,
    effectiveStatus: "UNPAID",
  },
  {
    id: "ob-dec",
    billingYear: 2026,
    billingMonth: 12,
    expectedAmount: 150000,
    amountPaid: 150000,
    remainingBalance: 0,
    effectiveStatus: "PAID",
  },
];

test("isObligationSelectable excludes paid, settled, waived, and zero-balance months", () => {
  assert.equal(isObligationSelectable(sampleObligations[0]), true);
  assert.equal(isObligationSelectable(sampleObligations[1]), true);
  assert.equal(isObligationSelectable(sampleObligations[3]), false);
  assert.equal(
    isObligationSelectable({ ...sampleObligations[1], effectiveStatus: "WAIVED" }),
    false,
  );
  assert.equal(
    isObligationSelectable({ ...sampleObligations[1], effectiveStatus: "SETTLED" }),
    false,
  );
});

test("multi-month selection requires full remaining balance (Jan 100k + Feb 150k + Mar 150k = 400k) and disables partial input", () => {
  const res = evaluateRentMonthSelection(
    sampleObligations,
    ["ob-mar", "ob-jan", "ob-feb"],
    true,
    "50000",
  );
  assert.equal(res.validationError, null);
  assert.equal(res.canUsePartial, false);
  assert.equal(res.requiredFullTotal, 400000);
  assert.equal(res.effectiveAmount, 400000);
  assert.deepEqual(
    res.selected.map((o) => o.id),
    ["ob-jan", "ob-feb", "ob-mar"],
  );
});

test("single-month selection supports partial installment only when allowInstallments is true", () => {
  const allowed = evaluateRentMonthSelection(sampleObligations, ["ob-feb"], true, "60000");
  assert.equal(allowed.canUsePartial, true);
  assert.equal(allowed.effectiveAmount, 60000);
  assert.equal(allowed.validationError, null);

  const overpayment = evaluateRentMonthSelection(sampleObligations, ["ob-feb"], true, "160000");
  assert.match(overpayment.validationError ?? "", /cannot exceed/i);

  const nonInteger = evaluateRentMonthSelection(sampleObligations, ["ob-feb"], true, "60000.5");
  assert.match(nonInteger.validationError ?? "", /whole RWF/i);

  const disabled = evaluateRentMonthSelection(sampleObligations, ["ob-feb"], false, "60000");
  assert.equal(disabled.canUsePartial, false);
  assert.equal(disabled.effectiveAmount, 150000);
  assert.equal(disabled.validationError, null);
});

test("formatBillingMonth formats deterministic UTC month labels", () => {
  assert.equal(formatBillingMonth(2027, 1, "en"), "January 2027");
  assert.equal(formatBillingMonth(2027, 3, "en"), "March 2027");
});

test("Phase 2B payment components stay <= 120 lines and contain zero mock payment store usage", () => {
  const files = [
    "components/dashboard/renter/payments/ObligationSelectionList.tsx",
    "components/dashboard/renter/payments/PayRentMethodBar.tsx",
    "components/dashboard/renter/payments/PayRentReviewCard.tsx",
    "components/dashboard/renter/payments/PayRentSubmittedCard.tsx",
    "components/dashboard/renter/payments/PayRentView.tsx",
    "components/dashboard/renter/payments/RenterPaymentsView.tsx",
    "components/dashboard/landlord/payments/LandlordPaymentRow.tsx",
    "components/dashboard/landlord/payments/LandlordPaymentsView.tsx",
  ];

  for (const rel of files) {
    const content = readFileSync(path.join(rootDir, rel), "utf8");
    const lineCount = content.split(/\r?\n/).length;
    assert.ok(lineCount <= 120, `${rel} has ${lineCount} lines (must be <= 120)`);
    assert.equal(content.includes("useRenterWorkspace"), false, `${rel} must not use mock renter store`);
    assert.equal(content.includes("useLandlordWorkspace"), false, `${rel} must not use mock landlord store`);
  }
});
