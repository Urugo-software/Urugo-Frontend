import assert from "node:assert/strict";
import test from "node:test";
import {
  canPublishUnit,
  getUnitPublicationBlockers,
} from "../utils/property-unit-publication.ts";

function unit(overrides = {}) {
  return {
    id: "unit-1",
    propertyId: "property-1",
    displayName: "Apt 1",
    bedrooms: 2,
    bathrooms: 1,
    monthlyRent: 200000,
    securityDeposit: 0,
    initialPaymentMonths: 1,
    availableFrom: "2026-12-03",
    photos: ["unit.jpg"],
    amenities: [],
    defaultOverrideFields: [],
    isActive: true,
    isPublished: false,
    leases: [],
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

const similarContext = {
  listingMode: "SIMILAR",
  parentStatus: "AVAILABLE",
  parentIsActive: true,
  parentPhotoCount: 5,
};

const differentContext = {
  listingMode: "DIFFERENT",
  parentStatus: "DRAFT",
  parentIsActive: true,
  parentPhotoCount: 0,
};

test("complete Similar unit can be published without an admin review", () => {
  const unreviewedUnit = unit();
  assert.equal(canPublishUnit(unreviewedUnit, similarContext), true);
  assert.deepEqual(getUnitPublicationBlockers(unreviewedUnit, similarContext), []);
});

test("Different units publish independently while the private parent remains Draft", () => {
  const publishable = unit({ id: "different-1", photos: ["one.jpg"] });
  const blocked = unit({ id: "different-2", isActive: false, photos: [] });

  assert.equal(canPublishUnit(publishable, differentContext), true);
  assert.deepEqual(getUnitPublicationBlockers(blocked, differentContext), ["inactive", "unitPhotos"]);
});

test("publication still requires complete terms, required images, eligible parent, and no reserving lease", () => {
  const incomplete = unit({
    monthlyRent: null,
    securityDeposit: null,
    initialPaymentMonths: null,
    availableFrom: null,
    bedrooms: null,
    bathrooms: null,
    photos: [],
    leases: [{ id: "lease-1", status: "ACTIVE" }],
  });
  assert.deepEqual(getUnitPublicationBlockers(incomplete, {
    ...similarContext,
    parentStatus: "MAINTENANCE",
    parentIsActive: false,
    parentPhotoCount: 2,
  }), [
    "incompleteTerms",
    "parentInactive",
    "similarParentUnavailable",
    "sharedPhotos",
    "reservingLease",
  ]);
  assert.equal(canPublishUnit(unit({ photos: [] }), differentContext), false);
});

test("future-dated units may be published and become publicly visible on their availability date", () => {
  assert.equal(canPublishUnit(unit({ availableFrom: "2027-01-01" }), similarContext), true);
});

test("historical review fields cannot block publication", () => {
  const legacyUnit = unit({
    approvedTermsRevision: null,
    approvedTermsReviewAttempt: null,
    termsReviews: [{ decision: "PENDING" }],
  });
  assert.equal(canPublishUnit(legacyUnit, differentContext), true);
});
