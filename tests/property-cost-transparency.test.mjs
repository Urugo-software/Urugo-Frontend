import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";

const rootDir = process.cwd();

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@/utils/initials") {
      return {
        shortCircuit: true,
        url: pathToFileURL(path.join(rootDir, "utils/initials.ts")).href,
      };
    }
    return nextResolve(specifier, context);
  },
});

const { toPropertyDetailsModel, toPublicPropertyDto } = await import(
  "../mappers/public-property.mapper.ts"
);

const baseListing = {
  listingType: "STANDALONE_PROPERTY",
  id: "prop-1",
  propertyId: "prop-1",
  unitId: null,
  unitName: null,
  title: "Kacyiru House",
  address: "KG 10 Ave",
  city: "Kigali",
  province: "Kigali",
  district: "Gasabo",
  sector: "Kacyiru",
  bedrooms: 3,
  bathrooms: 2,
  hasParking: true,
  hasWifi: true,
  securityIncluded: false,
  includesWater: true,
  includesElectricity: false,
  propertyType: "HOUSE",
  photos: ["/photo.jpg"],
  amenities: [],
  highlights: ["Balcony", "Quiet street"],
  description: "Spacious home",
  monthlyRent: 300000,
  minRent: 300000,
  maxRent: 300000,
  securityDeposit: null,
  initialPaymentMonths: null,
  initialPaymentPrice: null,
  availableFrom: null,
  declaredUnits: null,
  configuredUnits: 0,
  availableUnits: 1,
};

test("toPublicPropertyDto and toPropertyDetailsModel never fabricate missing move-in costs or equate WiFi/parking with included in rent", () => {
  const dto = toPublicPropertyDto(baseListing);
  assert.equal(dto.securityDeposit, null);
  assert.equal(dto.initialPaymentMonths, null);
  assert.equal(dto.initialPaymentPrice, null);

  const model = toPropertyDetailsModel(dto);
  assert.deepEqual(model.moveInCosts, []);
  assert.deepEqual(model.costSummary?.includedInRent, ["water"]);
  assert.deepEqual(model.costSummary?.paidSeparately, []);
  assert.deepEqual(model.costSummary?.coveredByLandlord, []);
  assert.equal(model.costSummary?.monthlyRent, 300000);
});

test("toPropertyDetailsModel includes only actually configured positive move-in costs", () => {
  const withDepositOnly = toPropertyDetailsModel(
    toPublicPropertyDto({ ...baseListing, securityDeposit: 300000 }),
  );
  assert.deepEqual(withDepositOnly.moveInCosts, [
    { label: "Security deposit", amount: 300000 },
  ]);

  const withBoth = toPropertyDetailsModel(
    toPublicPropertyDto({
      ...baseListing,
      securityDeposit: 300000,
      initialPaymentMonths: 2,
      initialPaymentPrice: 600000,
    }),
  );
  assert.deepEqual(withBoth.moveInCosts, [
    { label: "Initial rent (2 mo)", amount: 600000 },
    { label: "Security deposit", amount: 300000 },
  ]);
});

test("PropertyDetails removes the separate What's included section and keeps Highlights", () => {
  const src = readFileSync(
    path.join(rootDir, "components/platform/properties/propertyDescription/PropertyDetails.tsx"),
    "utf8",
  );
  assert.equal(src.includes("PropertyAmenities"), false);
  assert.match(src, /highlightsHeading/);
  assert.match(src, /PaymentCostBreakdown/);
});

test("PaymentCostBreakdowns hides empty groups, avoids RWF 0, and shows total when calculable", () => {
  const src = readFileSync(
    path.join(rootDir, "components/platform/properties/propertyDescription/PaymentCostBreakdowns.tsx"),
    "utf8",
  );
  assert.match(src, /includedInRent\.length > 0/);
  assert.match(src, /paidSeparately\.length > 0/);
  assert.match(src, /coveredByLandlord\.length > 0/);
  assert.match(src, /validMoveInCosts\.length > 0/);
  assert.match(src, /costSummary\?\.canCalculateMoveInTotal !== false/);
});

test("toPropertyDetailsModel groups structured costResponsibilities and respects override over legacy flags", () => {
  const model = toPropertyDetailsModel(
    toPublicPropertyDto({
      ...baseListing,
      includesWater: true,
      includesElectricity: true,
      costResponsibilities: {
        water: "PAID_SEPARATELY",
        wifi: "PAID_SEPARATELY",
        security: "COVERED_BY_LANDLORD",
        garbage_collection: "INCLUDED_IN_RENT",
      },
    }),
  );
  assert.deepEqual(model.costSummary?.includedInRent, ["garbage_collection", "electricity"]);
  assert.deepEqual(model.costSummary?.paidSeparately, ["water", "wifi"]);
  assert.deepEqual(model.costSummary?.coveredByLandlord, ["security"]);
});

test("canCalculateMoveInTotal is false when advance rent months lack an amount, and true for single known deposit", () => {
  const partial = toPropertyDetailsModel(
    toPublicPropertyDto({
      ...baseListing,
      securityDeposit: 300000,
      initialPaymentMonths: 2,
      initialPaymentPrice: null,
    }),
  );
  assert.equal(partial.costSummary?.canCalculateMoveInTotal, false);
  assert.deepEqual(partial.moveInCosts, [{ label: "Security deposit", amount: 300000 }]);

  const depositOnly = toPropertyDetailsModel(
    toPublicPropertyDto({ ...baseListing, securityDeposit: 300000 }),
  );
  assert.equal(depositOnly.costSummary?.canCalculateMoveInTotal, true);
});

test("EN and RW landlord.json costResponsibilities keys remain in 100% parity", () => {
  const keys = (obj, prefix = "") =>
    Object.entries(obj).flatMap(([k, v]) => {
      const p = prefix ? `${prefix}.${k}` : k;
      return v && typeof v === "object" && !Array.isArray(v) ? keys(v, p) : [p];
    });
  const enObj = JSON.parse(readFileSync(path.join(rootDir, "messages/en/landlord.json"), "utf8"));
  const rwObj = JSON.parse(readFileSync(path.join(rootDir, "messages/rw/landlord.json"), "utf8"));
  const en = new Set(keys(enObj.properties.costResponsibilities));
  const rw = new Set(keys(rwObj.properties.costResponsibilities));
  assert.deepEqual([...en].filter((k) => !rw.has(k)), []);
  assert.deepEqual([...rw].filter((k) => !en.has(k)), []);
});

test("EN and RW properties.json keys remain in 100% parity", () => {
  const keys = (obj, prefix = "") =>
    Object.entries(obj).flatMap(([k, v]) => {
      const p = prefix ? `${prefix}.${k}` : k;
      return v && typeof v === "object" && !Array.isArray(v) ? keys(v, p) : [p];
    });
  const en = new Set(keys(JSON.parse(readFileSync(path.join(rootDir, "messages/en/properties.json"), "utf8"))));
  const rw = new Set(keys(JSON.parse(readFileSync(path.join(rootDir, "messages/rw/properties.json"), "utf8"))));
  assert.deepEqual([...en].filter((k) => !rw.has(k)), []);
  assert.deepEqual([...rw].filter((k) => !en.has(k)), []);
});
