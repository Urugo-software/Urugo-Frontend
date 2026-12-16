import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  buildAddRenterHref,
  isPropertyEligibleForOnboarding,
  isUnitEligibleForOnboarding,
} from "../utils/tenancy-onboarding-core.ts";

const rootDir = process.cwd();
const read = (rel) => readFileSync(path.join(rootDir, rel), "utf8");

test("buildAddRenterHref constructs safe URLs for standalone properties and units", () => {
  assert.equal(buildAddRenterHref("prop-123"), "/landlord/renters/add?propertyId=prop-123");
  assert.equal(
    buildAddRenterHref("prop-123", "unit-456"),
    "/landlord/renters/add?propertyId=prop-123&unitId=unit-456",
  );
  assert.equal(buildAddRenterHref("  "), "/landlord/renters/add");
  assert.equal(buildAddRenterHref("prop-1", "  "), "/landlord/renters/add?propertyId=prop-1");
});

test("onboarding eligibility gates standalone houses and units accurately", () => {
  const baseProp = {
    id: "p1",
    name: "House",
    address: "KG 1",
    city: "Kigali",
    district: "Gasabo",
    mode: "STANDALONE",
  };
  assert.equal(isPropertyEligibleForOnboarding({ ...baseProp, status: "AVAILABLE", isActive: true }), true);
  assert.equal(isPropertyEligibleForOnboarding({ ...baseProp, status: "OCCUPIED", isActive: true }), false);
  assert.equal(isPropertyEligibleForOnboarding({ ...baseProp, status: "AVAILABLE", isActive: false }), false);

  const baseUnit = {
    id: "u1",
    propertyId: "p1",
    displayName: "Unit 1",
    bedrooms: 2,
    bathrooms: 1,
    monthlyRent: 200000,
    photos: [],
    amenities: [],
    defaultOverrideFields: [],
    isActive: true,
    isPublished: true,
    termsRevision: 1,
    createdAt: "",
    updatedAt: "",
  };
  assert.equal(isUnitEligibleForOnboarding({ ...baseUnit, leases: [] }), true);
  assert.equal(isUnitEligibleForOnboarding({ ...baseUnit, leases: [{ id: "l1", status: "ACTIVE" }] }), false);
  assert.equal(isUnitEligibleForOnboarding({ ...baseUnit, leases: [{ id: "l1", status: "TERMINATED" }] }), true);
  assert.equal(isUnitEligibleForOnboarding({ ...baseUnit, isActive: false, leases: [] }), false);
});

test("public property detail page tracks views via lightweight client leaf while staying a Server Component", () => {
  const detailsSrc = read("components/platform/properties/propertyDescription/PropertyDetails.tsx");
  assert.equal(/^['"]use client['"]/.test(detailsSrc.trimStart()), false);
  assert.match(detailsSrc, /<PropertyViewTracker/);

  const trackerSrc = read("components/platform/properties/propertyDescription/PropertyViewTracker.tsx");
  assert.match(trackerSrc, /recordPublicPropertyView/);
  assert.match(trackerSrc, /recordPublicUnitView/);
  assert.ok(trackerSrc.split(/\r?\n/).length <= 120);

  const mapperSrc = read("mappers/landlord-property.mapper.ts");
  assert.match(mapperSrc, /viewsCount:\s*typeof dto\.viewsCount === "number" \? dto\.viewsCount : 0/);
});

test("Add Renter buttons and wizard preselection wire eligibility checks and stay <= 120 lines", () => {
  for (const rel of [
    "components/dashboard/landlord/properties/property-details-view/PropertyDetailsHeader.tsx",
    "components/dashboard/landlord/properties/property-units-panel/UnitRowActions.tsx",
    "components/dashboard/landlord/properties/property-units-panel/UnitDetailsDialog.tsx",
    "components/dashboard/landlord/renters/RenterRegistrationWizard.tsx",
  ]) {
    const src = read(rel);
    const lines = src.split(/\r?\n/).length;
    assert.ok(lines <= 120, `${rel} has ${lines} lines (must be <= 120)`);
  }

  const headerSrc = read("components/dashboard/landlord/properties/property-details-view/PropertyDetailsHeader.tsx");
  assert.match(headerSrc, /isPropertyEligibleForOnboarding/);
  assert.match(headerSrc, /buildAddRenterHref\(property\.id\)/);

  const unitActionsSrc = read("components/dashboard/landlord/properties/property-units-panel/UnitRowActions.tsx");
  assert.match(unitActionsSrc, /isUnitEligibleForOnboarding\(unit\)/);
  assert.match(unitActionsSrc, /buildAddRenterHref\(propertyId, unit\.id\)/);

  const onboardingHook = read("hooks/useLandlordTenancyOnboarding.ts");
  assert.match(onboardingHook, /searchParams\.get\("propertyId"\)/);
  assert.match(onboardingHook, /searchParams\.get\("unitId"\)/);
  assert.match(onboardingHook, /isPropertyEligibleForOnboarding/);
  assert.match(onboardingHook, /isUnitEligibleForOnboarding/);
});

test("EN and RW landlord translations contain matching Add Renter and preselection keys", () => {
  const en = JSON.parse(read("messages/en/landlord.json"));
  const rw = JSON.parse(read("messages/rw/landlord.json"));
  assert.ok(en.properties.details.addRenter && rw.properties.details.addRenter);
  assert.ok(en.properties.units.addRenter && rw.properties.units.addRenter);
  assert.ok(en.renters.onboarding.preselectedTarget && rw.renters.onboarding.preselectedTarget);
  assert.ok(en.renters.onboarding.preselectedTargetWithUnit && rw.renters.onboarding.preselectedTargetWithUnit);
});
