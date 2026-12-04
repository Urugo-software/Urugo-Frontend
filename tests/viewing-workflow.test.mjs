import assert from "node:assert/strict";
import test from "node:test";
import { getKigaliDateTime, isFutureKigaliDateTime, isWithinKigaliViewingHorizon, toKigaliDateTimeIso } from "../utils/viewing-date.ts";
import { mapLandlordSchedule, mapPublicViewingRequest } from "../mappers/landlord-viewing.mapper.ts";

test("viewing form date helpers use Africa/Kigali wall time", () => {
  const now = new Date("2026-12-05T08:00:00.000Z");
  assert.deepEqual(getKigaliDateTime(now), { date: "2026-12-05", time: "10:00" });
  assert.equal(isFutureKigaliDateTime("2026-12-05", "10:01", now), true);
  assert.equal(isFutureKigaliDateTime("2026-12-05", "09:59", now), false);
  assert.equal(isWithinKigaliViewingHorizon("2026-12-05", "10:01", now), true);
  assert.equal(isWithinKigaliViewingHorizon("2027-04-05", "10:00", now), false);
  assert.equal(toKigaliDateTimeIso("2026-12-05", "10:00"), "2026-12-05T10:00:00+02:00");
});

test("Different viewing request mapping identifies the unit and parent separately", () => {
  const result = mapPublicViewingRequest({
    source: "PUBLIC_REQUEST",
    id: "request-1",
    propertyId: "parent-1",
    unitId: "unit-1",
    unitNameSnapshot: "Unit A",
    unitMonthlyRentSnapshot: 200000,
    requesterName: "Aline",
    requesterPhone: "+250788000111",
    requesterEmail: "aline@example.com",
    preferredDate: "2026-12-05T08:00:00.000Z",
    preferredTime: "10:00",
    note: null,
    status: "PENDING",
    proposedDate: null,
    confirmedDate: null,
    declineReason: null,
    createdAt: "2026-12-01T10:00:00.000Z",
    property: { id: "parent-1", title: "Private building", address: "KG 1", district: "Gasabo" },
    listingSummary: {
      propertyId: "parent-1",
      propertyName: "Private building",
      propertyMode: "MULTI_UNIT",
      unitListingMode: "DIFFERENT",
      listingType: "UNIT",
      displayName: "Unit A",
      coverImage: "https://images.example/unit-a.jpg",
      images: ["https://images.example/unit-a.jpg"],
      unitId: "unit-1",
      unitName: "Unit A",
      parentLocation: "KG 1",
    },
  });
  assert.equal(result.propertyName, "Unit A");
  assert.equal(result.preferredTime, "10:00");
  assert.equal(result.listingSummary?.propertyName, "Private building");
  assert.equal(result.listingSummary?.coverImage, "https://images.example/unit-a.jpg");
});

test("unknown listing metadata remains explicitly unavailable in the landlord feed", () => {
  const result = mapPublicViewingRequest({
    source: "PUBLIC_REQUEST",
    id: "request-unknown",
    propertyId: "parent-1",
    unitId: null,
    unitNameSnapshot: null,
    unitMonthlyRentSnapshot: null,
    requesterName: "Aline",
    requesterPhone: "+250788000111",
    requesterEmail: "aline@example.com",
    preferredDate: "2026-12-05T08:00:00.000Z",
    preferredTime: "10:00",
    note: null,
    status: "PENDING",
    proposedDate: null,
    confirmedDate: null,
    declineReason: null,
    createdAt: "2026-12-01T10:00:00.000Z",
    property: { id: "parent-1", title: "Historical record", address: "KG 1", district: "Gasabo" },
    listingSummary: {
      propertyId: "parent-1",
      propertyName: "Viewing listing details unavailable",
      propertyMode: null,
      unitListingMode: null,
      listingType: "UNKNOWN",
      displayName: null,
      coverImage: null,
      images: [],
      unitId: null,
      unitName: null,
      parentLocation: null,
    },
  });
  assert.equal(result.propertyName, "Viewing listing details unavailable");
  assert.equal(result.listingSummary?.listingType, "UNKNOWN");
});

test("maps PASSED public requests and legacy schedules without implying attendance", () => {
  const publicRequest = mapPublicViewingRequest({
    source: "PUBLIC_REQUEST", id: "public-passed", propertyId: "property-1", unitId: null,
    unitNameSnapshot: null, unitMonthlyRentSnapshot: null, requesterName: "Aline",
    requesterPhone: "+250788000111", requesterEmail: "aline@example.test",
    preferredDate: "2026-12-05T08:00:00.000Z", preferredTime: "10:00", note: null,
    status: "PASSED", proposedDate: null, confirmedDate: "2026-12-05T08:00:00.000Z",
    declineReason: null, createdAt: "2026-12-01T10:00:00.000Z",
    property: { id: "property-1", title: "Test home", address: "KG 1", district: "Gasabo" },
  });
  const legacySchedule = mapLandlordSchedule({
    source: "SCHEDULE", id: "schedule-passed", propertyId: "property-1", unitId: null,
    unitNameSnapshot: null, unitMonthlyRentSnapshot: null, status: "PASSED",
    requestedDate: "2026-12-04T08:00:00.000Z", proposedDate: null,
    confirmedDate: "2026-12-05T08:00:00.000Z", rejectionReason: null, notes: null,
    cancelledAt: null, createdAt: "2026-12-01T10:00:00.000Z",
    property: { id: "property-1", title: "Test home", address: "KG 1", city: "Kigali", district: "Gasabo" },
    homeSeeker: { id: "renter-1", name: "Aline", email: "aline@example.test", phoneNumber: "+250788000111" },
  });
  assert.equal(publicRequest.status, "Passed");
  assert.equal(legacySchedule.status, "Passed");
  assert.notEqual(publicRequest.status, "Confirmed");
  assert.notEqual(legacySchedule.status, "Confirmed");
});
