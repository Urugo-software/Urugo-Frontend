import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  addUniqueObligationId,
  evaluateRentMonthSelection,
  formatMoveInPeriodRange,
  getAutofillObligationIds,
  getCurrentMonthStatus,
  getDueMoveInObligations,
  getEligibleBillingYears,
  getEligibleMonthsForYear,
  getNextUpcomingDueDate,
  getObligationTimingTag,
  getSelectableBillingYears,
  getSelectableMonthsForYear,
  getSelectableMoveInObligations,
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
    id: "ob-regular-paid-dec",
    billingYear: 2026,
    billingMonth: 12,
    periodStart: "2026-12-01",
    periodEnd: "2027-01-01",
    dueDate: "2026-12-05",
    expectedAmount: 200_000,
    amountPaid: 200_000,
    remainingBalance: 0,
    effectiveStatus: "PAID",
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

test("Selectable Month/Year lists include unpaid due, overdue, and upcoming months but exclude paid and move-in charges", () => {
  assert.deepEqual(getSelectableBillingYears(sampleObligations), [2026, 2027]);
  assert.deepEqual(
    getSelectableMonthsForYear(sampleObligations, 2026).map((m) => m.id),
    ["ob-overdue"],
  );
  assert.deepEqual(
    getSelectableMonthsForYear(sampleObligations, 2027).map((m) => m.id),
    ["ob-future"],
  );
  assert.equal(getObligationTimingTag(sampleObligations[1]), "overdue");
  assert.equal(getObligationTimingTag(sampleObligations[2]), "dueNow");
  assert.equal(getObligationTimingTag(sampleObligations[4]), "upcoming");

  // Legacy due-only helpers remain intact
  assert.deepEqual(getEligibleBillingYears(sampleObligations), [2026]);
  assert.deepEqual(
    getEligibleMonthsForYear(sampleObligations, 2026).map((m) => m.id),
    ["ob-overdue"],
  );
});

test("Current month status detects when current month is already paid", () => {
  const status = getCurrentMonthStatus(sampleObligations, new Date("2026-12-24T10:00:00.000Z"));
  assert.equal(status.year, 2026);
  assert.equal(status.month, 12);
  assert.equal(status.isCurrentMonthPaid, true);
  assert.equal(status.hasDueOrOverdue, true);
});

test("Move-in-period charges appear separately with clean range formatting", () => {
  assert.deepEqual(
    getDueMoveInObligations(sampleObligations).map((m) => m.id),
    ["ob-move-in-due"],
  );
  assert.deepEqual(
    getSelectableMoveInObligations(sampleObligations).map((m) => m.id),
    ["ob-move-in-due", "ob-move-in-future"],
  );
  assert.equal(
    formatMoveInPeriodRange("2026-12-23", "2027-01-01", "en"),
    "23–31 December 2026",
  );
});

test("Selection allows unpaid upcoming months, rejects paid/duplicate selections, and calculates remaining balances", () => {
  let selected = [];
  selected = addUniqueObligationId(selected, "ob-paid", sampleObligations);
  assert.deepEqual(selected, []);

  selected = addUniqueObligationId(selected, "ob-move-in-due", sampleObligations);
  selected = addUniqueObligationId(selected, "ob-move-in-due", sampleObligations);
  selected = addUniqueObligationId(selected, "ob-future", sampleObligations);
  assert.deepEqual(selected, ["ob-move-in-due", "ob-future"]);

  const evaluation = evaluateRentMonthSelection(sampleObligations, selected, true, "");
  assert.equal(evaluation.effectiveAmount, 260_000);
  assert.equal(evaluation.canUsePartial, false);
  assert.equal(evaluation.validationError, null);

  selected = removeObligationId(selected, "ob-move-in-due");
  const partialEval = evaluateRentMonthSelection(sampleObligations, selected, true, "100000");
  assert.equal(partialEval.canUsePartial, true);
  assert.equal(partialEval.effectiveAmount, 100_000);
  assert.equal(partialEval.validationError, null);
});

test("Pay Rent offers only MTN Mobile Money and Airtel Money and RenterPaymentsView hides future totals", () => {
  const root = path.resolve(import.meta.dirname, "..");
  const methodBar = fs.readFileSync(
    path.join(root, "components/dashboard/renter/payments/PayRentMethodBar.tsx"),
    "utf8",
  );
  assert.equal(methodBar.includes("mtn_momo"), true);
  assert.equal(methodBar.includes("airtel_money"), true);
  assert.equal(methodBar.includes("bank_transfer"), false);
  assert.equal(methodBar.includes('"cash"'), false);

  const paymentsView = fs.readFileSync(
    path.join(root, "components/dashboard/renter/payments/RenterPaymentsView.tsx"),
    "utf8",
  );
  assert.equal(
    /upcomingNote|futureUpcomingAmount|futureUpcomingBalance|upcomingBalance|totalRemainingBalance/.test(paymentsView),
    false,
  );
});

test("getNextUpcomingDueDate returns nearest future due date countdown in Kigali time", () => {
  const now = new Date("2026-12-24T10:00:00.000Z");
  assert.deepEqual(
    getNextUpcomingDueDate(
      [{ nextDueDate: "2027-01-10" }, { nextDueDate: "2026-12-27" }, { nextDueDate: null }],
      now,
    ),
    { dateIso: "2026-12-27", daysUntil: 3 },
  );
  assert.deepEqual(getNextUpcomingDueDate([{ nextDueDate: "2026-12-25" }], now), {
    dateIso: "2026-12-25",
    daysUntil: 1,
  });
  assert.equal(getNextUpcomingDueDate([{ nextDueDate: "2026-12-24" }], now), null);
});

test("getAutofillObligationIds selects payable due/overdue bills without including future or paid bills", () => {
  assert.deepEqual(getAutofillObligationIds(sampleObligations, "due"), [
    "ob-overdue",
    "ob-move-in-due",
  ]);
  assert.deepEqual(getAutofillObligationIds(sampleObligations, "overdue"), [
    "ob-overdue",
  ]);
  assert.deepEqual(getAutofillObligationIds(sampleObligations, null), []);
  assert.deepEqual(getAutofillObligationIds(sampleObligations, "unknown"), []);
});
