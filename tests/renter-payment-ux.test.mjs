import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  addUniqueObligationId,
  evaluateRentMonthSelection,
  formatMoveInPeriodRange,
  getDueMoveInObligations,
  getEligibleBillingYears,
  getEligibleMonthsForYear,
  removeObligationId,
} from "../utils/rent-month-selection.ts";

const sampleObligations = [
  {
    id: "ob-paid",
    billingYear: 2026,
    billingMonth: 10,
    periodStart: "2026-10-01",
    periodEnd: "2026-11-01",
    dueDate: "2026-10-05",
    expectedAmount: 200_000,
    amountPaid: 200_000,
    remainingBalance: 0,
    effectiveStatus: "PAID",
    isMoveInPeriodCharge: false,
    isFutureDue: false,
  },
  {
    id: "ob-overdue",
    billingYear: 2026,
    billingMonth: 11,
    periodStart: "2026-11-01",
    periodEnd: "2026-12-01",
    dueDate: "2026-11-05",
    expectedAmount: 200_000,
    amountPaid: 50_000,
    remainingBalance: 150_000,
    effectiveStatus: "OVERDUE",
    isMoveInPeriodCharge: false,
    isFutureDue: false,
  },
  {
    id: "ob-move-in-due",
    billingYear: 2026,
    billingMonth: 12,
    periodStart: "2026-12-23",
    periodEnd: "2027-01-01",
    dueDate: "2026-12-23",
    expectedAmount: 60_000,
    amountPaid: 0,
    remainingBalance: 60_000,
    effectiveStatus: "UNPAID",
    isMoveInPeriodCharge: true,
    isDueToday: true,
    isFutureDue: false,
  },
  {
    id: "ob-regular-due",
    billingYear: 2026,
    billingMonth: 12,
    periodStart: "2026-12-01",
    periodEnd: "2027-01-01",
    dueDate: "2026-12-05",
    expectedAmount: 200_000,
    amountPaid: 0,
    remainingBalance: 200_000,
    effectiveStatus: "OVERDUE",
    isMoveInPeriodCharge: false,
    isFutureDue: false,
  },
  {
    id: "ob-future",
    billingYear: 2027,
    billingMonth: 1,
    periodStart: "2027-01-01",
    periodEnd: "2027-02-01",
    dueDate: "2027-01-05",
    expectedAmount: 200_000,
    amountPaid: 0,
    remainingBalance: 200_000,
    effectiveStatus: "UNPAID",
    isMoveInPeriodCharge: false,
    isFutureDue: true,
  },
  {
    id: "ob-move-in-future",
    billingYear: 2027,
    billingMonth: 1,
    periodStart: "2027-01-05",
    periodEnd: "2027-01-15",
    dueDate: "2027-01-05",
    expectedAmount: 40_000,
    amountPaid: 0,
    remainingBalance: 40_000,
    effectiveStatus: "UNPAID",
    isMoveInPeriodCharge: true,
    isFutureDue: true,
  },
];

test("Month/Year selector returns only due or overdue unpaid regular obligations", () => {
  const years = getEligibleBillingYears(sampleObligations);
  assert.deepEqual(years, [2026]);

  const months2026 = getEligibleMonthsForYear(sampleObligations, 2026);
  assert.deepEqual(
    months2026.map((m) => m.id),
    ["ob-overdue", "ob-regular-due"],
  );

  // Move-in charge is excluded from regular Month/Year selector
  assert.equal(
    months2026.some((m) => m.isMoveInPeriodCharge),
    false,
  );
  // Paid and future obligations excluded
  assert.equal(
    months2026.some((m) => m.id === "ob-paid" || m.id === "ob-future"),
    false,
  );
});

test("Move-in-period charges appear separately only when due or overdue", () => {
  const dueMoveIn = getDueMoveInObligations(sampleObligations);
  assert.deepEqual(
    dueMoveIn.map((m) => m.id),
    ["ob-move-in-due"],
  );
  assert.equal(
    formatMoveInPeriodRange("2026-12-23", "2027-01-01", "en"),
    "23–31 December 2026",
  );
  assert.equal(
    formatMoveInPeriodRange("2026-12-23", "2027-01-05", "en"),
    "Dec 23, 2026 – Jan 4, 2027",
  );
});

test("Selection prevents future months, duplicates, and double-counting move-in charges", () => {
  let selected = [];
  selected = addUniqueObligationId(selected, "ob-future", sampleObligations);
  assert.deepEqual(selected, []);

  selected = addUniqueObligationId(selected, "ob-paid", sampleObligations);
  assert.deepEqual(selected, []);

  selected = addUniqueObligationId(selected, "ob-move-in-due", sampleObligations);
  selected = addUniqueObligationId(selected, "ob-move-in-due", sampleObligations); // duplicate ignored
  selected = addUniqueObligationId(selected, "ob-overdue", sampleObligations);
  assert.deepEqual(selected, ["ob-move-in-due", "ob-overdue"]);

  // Uses remaining balances (60k + 150k = 210k), never original amounts
  const evaluation = evaluateRentMonthSelection(
    sampleObligations,
    selected,
    true,
    "",
  );
  assert.equal(evaluation.effectiveAmount, 210_000);
  assert.equal(evaluation.canUsePartial, false);
  assert.equal(evaluation.validationError, null);

  // Removing works cleanly
  selected = removeObligationId(selected, "ob-move-in-due");
  assert.deepEqual(selected, ["ob-overdue"]);

  // Single remaining item allows partial installment when allowInstallments=true
  const partialEval = evaluateRentMonthSelection(
    sampleObligations,
    selected,
    true,
    "100000",
  );
  assert.equal(partialEval.canUsePartial, true);
  assert.equal(partialEval.effectiveAmount, 100_000);
  assert.equal(partialEval.validationError, null);
});

test("Normal Pay Rent page and RenterPaymentsView do not render future-rent totals or footnotes", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const files = [
    "components/dashboard/renter/payments/RenterPaymentsView.tsx",
    "components/dashboard/renter/payments/PayRentFlow.tsx",
    "components/dashboard/renter/payments/ObligationSelectionList.tsx",
    "components/dashboard/renter/payments/MoveInPeriodChargeCard.tsx",
    "components/dashboard/renter/payments/RentPeriodPicker.tsx",
  ];
  const forbidden = /upcomingNote|futureUpcomingAmount|futureUpcomingBalance|upcomingBalance|totalRemainingBalance/;

  for (const rel of files) {
    const source = fs.readFileSync(path.join(root, rel), "utf8");
    assert.equal(
      forbidden.test(source),
      false,
      `${rel} must not render or reference future-rent totals or footnotes`,
    );
  }

  const paymentsView = fs.readFileSync(
    path.join(root, "components/dashboard/renter/payments/RenterPaymentsView.tsx"),
    "utf8",
  );
  assert.equal(paymentsView.includes("outstandingDueAmount"), true);
  assert.equal(paymentsView.includes("totalAmountPaid"), true);
  assert.equal(paymentsView.includes("overdueAmount"), true);

  const selectionList = fs.readFileSync(
    path.join(root, "components/dashboard/renter/payments/ObligationSelectionList.tsx"),
    "utf8",
  );
  assert.equal(selectionList.includes('t("allCaughtUp")'), true);
});

