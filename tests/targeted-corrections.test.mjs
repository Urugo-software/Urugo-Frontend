import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { evaluateRentMonthSelection } from "../utils/rent-month-selection.ts";

const rootDir = process.cwd();
const read = (rel) => readFileSync(path.join(rootDir, rel), "utf8");
const json = (locale, file) => JSON.parse(read(`messages/${locale}/${file}.json`));

const ob = {
  id: "a",
  billingYear: 2027,
  billingMonth: 1,
  expectedAmount: 100,
  amountPaid: 0,
  remainingBalance: 100,
  effectiveStatus: "UNPAID",
};

test("rent selection validation returns message keys that exist in EN and RW", () => {
  const codes = new Set([
    evaluateRentMonthSelection([ob], [], true, "").validationError,
    evaluateRentMonthSelection([ob], ["a"], true, "1.5").validationError,
    evaluateRentMonthSelection([ob], ["a"], true, "0").validationError,
    evaluateRentMonthSelection([ob], ["a"], true, "101").validationError,
  ]);
  assert.deepEqual([...codes].sort(), ["amountExceeds", "amountPositive", "selectAtLeastOne", "wholeAmount"]);
  for (const locale of ["en", "rw"]) {
    const validation = json(locale, "renter").renter?.payments?.payRentLive?.validation
      ?? json(locale, "renter").payments.payRentLive.validation;
    for (const code of codes) assert.ok(validation[code], `${locale} missing validation.${code}`);
  }
});

test("landlord payment row reuses the renter method labels instead of raw values", () => {
  const src = read("components/dashboard/landlord/payments/LandlordPaymentRow.tsx");
  assert.match(src, /renter\.payments\.payRentLive\.methods/);
  assert.equal(src.includes("${payment.paymentMethod}"), false);
});

test("renter payments query is gated while leases load and lease selection lives in the URL", () => {
  const hooks = read("hooks/query/renter-payments.hooks.ts");
  assert.match(hooks, /enabled = true/);
  const view = read("components/dashboard/renter/payments/RenterPaymentsView.tsx");
  assert.equal(view.includes("leaseOverride"), false);
  assert.match(view, /useRenterLeaseParam/);
});
