import test from "node:test";
import assert from "node:assert/strict";
import {
  buildSnapshotVariableContext,
  computeBillingPeriodAmount,
  deriveAgreementConfirmationState,
  interpolateAdminAgreementText,
  isTrustworthySnapshot,
} from "../utils/admin-lease-agreement.ts";

test("computeBillingPeriodAmount matches backend cycle months", () => {
  assert.deepEqual(computeBillingPeriodAmount(250000, "MONTHLY"), { months: 1, amount: 250000 });
  assert.deepEqual(computeBillingPeriodAmount(250000, "QUARTERLY"), { months: 3, amount: 750000 });
  assert.deepEqual(computeBillingPeriodAmount(250000, "SEMI_ANNUALLY"), { months: 6, amount: 1500000 });
  assert.deepEqual(computeBillingPeriodAmount(250000, "ANNUALLY"), { months: 12, amount: 3000000 });
  assert.equal(computeBillingPeriodAmount(0, "MONTHLY"), null);
});

test("isTrustworthySnapshot rejects legacy backfills and incomplete snapshots", () => {
  const validSnapshot = {
    schemaVersion: 1,
    isLegacyBackfill: false,
    parties: { landlord: { name: "Alice" }, renter: { name: "Bob" } },
    property: { id: "p1", title: "House", address: "KG 1", city: "Kigali", district: "Gasabo" },
    terms: { monthlyRentRwf: 250000 },
    articles: [{ number: 1, title: "Rent", content: "{{MONTHLY_RENT}}" }],
  };
  assert.equal(isTrustworthySnapshot({ isLegacyBackfill: false, snapshot: validSnapshot }), true);
  assert.equal(isTrustworthySnapshot({ isLegacyBackfill: true, snapshot: validSnapshot }), false);
  assert.equal(isTrustworthySnapshot({ isLegacyBackfill: false, snapshot: { ...validSnapshot, isLegacyBackfill: true } }), false);
  assert.equal(isTrustworthySnapshot({ isLegacyBackfill: false, snapshot: null }), false);
  assert.equal(isTrustworthySnapshot(undefined), false);
});

test("buildSnapshotVariableContext freezes values independently of mutable live edits", () => {
  const frozenSnapshot = {
    parties: {
      landlord: { name: "Original Landlord", email: "old@landlord.rw", phone: "0788000001" },
      renter: { name: "Original Renter", email: "old@renter.rw", phone: "0788000002" },
    },
    property: {
      id: "p1",
      title: "Original House",
      address: "KG 10 Ave",
      district: "Gasabo",
      city: "Kigali",
      unitDisplayName: "Unit A",
    },
    terms: {
      startDateIso: "2026-01-01T00:00:00.000Z",
      endDateIso: null,
      monthlyRentRwf: 250000,
      securityDepositRwf: 250000,
      paymentDueDay: 5,
      includesWater: true,
      includesElectricity: false,
      earlyTerminationRentPolicy: "FULL_FINAL_PERIOD",
    },
    articles: [],
  };

  const ctx = buildSnapshotVariableContext(frozenSnapshot);
  const { rendered, missingTokens } = interpolateAdminAgreementText(
    "Landlord: {{LANDLORD_NAME}}, Renter: {{RENTER_NAME}}, Address: {{PROPERTY_ADDRESS}}, Rent: {{MONTHLY_RENT}}",
    ctx,
  );
  assert.equal(missingTokens.length, 0);
  assert.match(rendered, /Original Landlord/);
  assert.match(rendered, /Original Renter/);
  assert.match(rendered, /KG 10 Ave, Gasabo, Kigali/);
  assert.match(rendered, /250,000 RWF/);
  assert.doesNotMatch(rendered, /\{\{/);
});

test("deriveAgreementConfirmationState scopes confirmations to exact versionId", () => {
  const bothOnV1 = [
    { versionId: "v1", party: "LANDLORD" },
    { versionId: "v1", party: "RENTER" },
  ];
  assert.deepEqual(deriveAgreementConfirmationState("CONFIRMED_BY_BOTH", bothOnV1, "v1"), {
    state: "FULLY_CONFIRMED",
    pendingParties: [],
  });
  // Amendment v2 with only landlord confirmation must NOT borrow v1's renter confirmation
  const mixed = [
    { versionId: "v1", party: "LANDLORD" },
    { versionId: "v1", party: "RENTER" },
    { versionId: "v2", party: "LANDLORD" },
  ];
  assert.deepEqual(deriveAgreementConfirmationState("SENT_FOR_REVIEW", mixed, "v2"), {
    state: "PARTIALLY_CONFIRMED",
    pendingParties: ["RENTER"],
  });
});

test("interpolateAdminAgreementText marks missing values explicitly without raw tokens", () => {
  const { rendered, missingTokens } = interpolateAdminAgreementText(
    "Unit {{UNIT_NUMBER}} at {{PROPERTY_ADDRESS}}",
    { unitNumber: null, propertyAddress: "KG 5 St" },
  );
  assert.deepEqual(missingTokens, ["UNIT_NUMBER"]);
  assert.equal(rendered, "Unit [Missing: Unit number] at KG 5 St");
});
