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
    if (specifier === "@/utils/property-amenities") {
      return {
        shortCircuit: true,
        url: pathToFileURL(path.join(rootDir, "utils/property-amenities.ts")).href,
      };
    }
    return nextResolve(specifier, context);
  },
});

const { toPropertyDetailsModel, toPublicPropertyDto } = await import(
  "../mappers/public-property.mapper.ts"
);
const {
  validateCustomAmenity,
  validateCustomExpenseName,
  canonicalizeAmenityList,
  areAmenityListsEqual,
} = await import("../utils/property-amenities.ts");
const { toPropertyWritePayload } = await import(
  "../mappers/landlord-property.mapper.ts"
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

test("PropertyDetails keeps Highlights separate and renders Amenities and PaymentCostBreakdown", () => {
  const src = readFileSync(
    path.join(rootDir, "components/platform/properties/propertyDescription/PropertyDetails.tsx"),
    "utf8",
  );
  assert.match(src, /highlightsHeading/);
  assert.match(src, /<PropertyAmenities amenities=\{property\.amenities\} \/>/);
  assert.match(src, /property\.amenities\.length > 0/);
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

test("validateCustomAmenity normalizes whitespace and blocks empty, duplicate, and WiFi/Wi-Fi collisions", () => {
  assert.deepEqual(validateCustomAmenity("  Swimming   Pool ", ["Parking"]), {
    ok: true,
    value: "Swimming Pool",
  });
  assert.deepEqual(validateCustomAmenity("   ", []), { ok: false, code: "empty" });
  assert.deepEqual(validateCustomAmenity("parking", ["Parking"]), { ok: false, code: "duplicate" });
  assert.deepEqual(validateCustomAmenity("Wi-Fi", ["WiFi"]), { ok: false, code: "duplicate" });
  assert.deepEqual(validateCustomAmenity("A".repeat(61), []), { ok: false, code: "tooLong" });
});

test("validateCustomExpenseName blocks predefined collisions and duplicates", () => {
  assert.deepEqual(validateCustomExpenseName("  Pool   maintenance ", []), {
    ok: true,
    value: "Pool maintenance",
  });
  assert.deepEqual(validateCustomExpenseName("Water", []), { ok: false, code: "duplicate" });
  assert.deepEqual(validateCustomExpenseName("wi-fi", []), { ok: false, code: "duplicate" });
  assert.deepEqual(
    validateCustomExpenseName("pool maintenance", ["Pool maintenance"]),
    { ok: false, code: "duplicate" },
  );
  assert.deepEqual(validateCustomExpenseName("   ", []), { ok: false, code: "empty" });
});

test("toPropertyDetailsModel maps custom expenses across all four responsibilities without inventing inclusion", () => {
  const model = toPropertyDetailsModel(
    toPublicPropertyDto({
      ...baseListing,
      amenities: ["Parking", "WiFi", "Swimming Pool"],
      costResponsibilities: {
        water: "INCLUDED_IN_RENT",
        wifi: "PAID_SEPARATELY",
        custom: [
          { name: "Generator fuel", responsibility: "PAID_SEPARATELY" },
          { name: "Pool maintenance", responsibility: "COVERED_BY_LANDLORD" },
          { name: "Cable TV", responsibility: "NOT_SPECIFIED" },
          { name: "Estate levy", responsibility: "INCLUDED_IN_RENT" },
        ],
      },
    }),
  );
  assert.deepEqual(model.costSummary?.includedInRent, ["water", "Estate levy"]);
  assert.deepEqual(model.costSummary?.paidSeparately, ["wifi", "Generator fuel"]);
  assert.deepEqual(model.costSummary?.coveredByLandlord, ["Pool maintenance"]);
  assert.deepEqual(model.costSummary?.notSpecifiedCustom, ["Cable TV"]);
  assert.deepEqual(
    model.amenities.map((a) => a.name),
    ["Parking", "WiFi", "Swimming Pool"],
  );
});

test("explicit NOT_SPECIFIED on water and electricity overrides legacy includesWater/includesElectricity flags", () => {
  const withExplicitUnspecified = toPropertyDetailsModel(
    toPublicPropertyDto({
      ...baseListing,
      includesWater: true,
      includesElectricity: true,
      costResponsibilities: {
        water: "NOT_SPECIFIED",
        electricity: "NOT_SPECIFIED",
      },
    }),
  );
  assert.deepEqual(withExplicitUnspecified.costSummary?.includedInRent, []);
  assert.deepEqual(withExplicitUnspecified.costSummary?.paidSeparately, []);
  assert.deepEqual(withExplicitUnspecified.costSummary?.coveredByLandlord, []);

  const legacyNull = toPropertyDetailsModel(
    toPublicPropertyDto({
      ...baseListing,
      includesWater: true,
      includesElectricity: true,
      costResponsibilities: null,
    }),
  );
  assert.deepEqual(legacyNull.costSummary?.includedInRent, ["water", "electricity"]);
});

test("canonicalizeAmenityList deduplicates legacy case variants and Wi-Fi/WiFi aliases without losing custom items", () => {
  assert.deepEqual(
    canonicalizeAmenityList(["Parking", "parking", "Wi-Fi", "WiFi", "  Swimming  Pool  ", ""]),
    ["Parking", "WiFi", "Swimming Pool"],
  );
  assert.equal(areAmenityListsEqual(["Parking", "WiFi"], ["Parking", "WiFi"]), true);
  assert.equal(areAmenityListsEqual(["Parking", "WiFi"], ["Parking", "Wi-Fi"]), false);
});

test("toPropertyWritePayload omits amenities when undefined to preserve unrelated partial updates", () => {
  const payload = toPropertyWritePayload(
    { name: "Updated Title", type: "HOUSE", bedrooms: 2, bathrooms: 1, expectedMonthlyRentRwf: 250000 },
    { address: "KG 1", city: "Kigali", province: "Kigali", district: "GASABO", mode: "STANDALONE", photos: ["/a.jpg"] },
  );
  assert.equal("amenities" in payload, false);
});
