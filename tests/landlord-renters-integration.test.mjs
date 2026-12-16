import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  mapLandlordRenter,
  mapLandlordRentersPage,
} from "../mappers/landlord-renter.mapper.ts";
import { getLandlordRenterErrorStatus } from "../utils/landlord-renter-error.ts";
import { formatRenterLocation } from "../utils/renter-profile.ts";
import {
  summarizeRenterTenancies,
  toSafeHttpUrl,
} from "../utils/renter-tenancy.ts";

function lease(overrides = {}) {
  return {
    id: "lease-1",
    propertyId: "property-1",
    propertyTitle: "Sunny Apartment",
    unitId: "unit-1",
    unitName: "A-01",
    startDate: "2026-02-01T00:00:00.000Z",
    endDate: null,
    monthlyRent: 350000,
    securityDeposit: 350000,
    status: "ACTIVE",
    contractUrl: null,
    ...overrides,
  };
}

const renterDto = {
  id: "renter-1",
  name: "John Renter",
  phoneNumber: "+250788000111",
  image: null,
  emailVerified: true,
  associationStatus: "ACTIVE",
  leases: [
    lease(),
    lease({
      id: "lease-2",
      propertyId: "property-2",
      propertyTitle: "Lake View House",
      unitId: null,
      unitName: null,
      startDate: "2026-03-01T00:00:00.000Z",
      monthlyRent: 500000,
      securityDeposit: 500000,
      contractUrl: "https://example.test/lease-2.pdf",
    }),
    lease({
      id: "lease-3",
      propertyId: "property-3",
      propertyTitle: "Old Town Flat",
      unitId: "unit-3",
      unitName: "B-02",
      startDate: "2024-01-01T00:00:00.000Z",
      endDate: "2024-12-31T00:00:00.000Z",
      monthlyRent: 200000,
      securityDeposit: 200000,
      status: "TERMINATED",
    }),
  ],
};

test("maps every lease instead of collapsing a renter to one tenancy", () => {
  const renter = mapLandlordRenter(renterDto);

  assert.equal(renter.leases.length, 3);
  assert.equal(renter.phone, "+250788000111");
  assert.equal(renter.avatar, null);
  assert.equal(renter.emailVerified, true);

  const summary = summarizeRenterTenancies(renter.leases);
  assert.equal(summary.activeCount, 2);
  assert.equal(summary.activeLeases.length, 2);
  assert.equal(summary.historicalLeases.length, 1);
  assert.equal(summary.totalActiveMonthlyRent, 850000);
  assert.equal(summary.primaryLease?.id, "lease-2");
  assert.equal(summary.primaryLease?.unitName, null);
});

test("keeps pending and historical leases out of the active total", () => {
  const summary = summarizeRenterTenancies([
    lease({
      id: "pending-lease",
      status: "PENDING",
      startDate: "2026-04-01T00:00:00.000Z",
      monthlyRent: 450000,
    }),
    lease({
      id: "old-lease",
      status: "TERMINATED",
      startDate: "2023-01-01T00:00:00.000Z",
      endDate: "2023-12-31T00:00:00.000Z",
      monthlyRent: 150000,
    }),
  ]);

  assert.equal(summary.activeCount, 0);
  assert.equal(summary.totalActiveMonthlyRent, 0);
  assert.equal(summary.pendingLeases.length, 1);
  assert.equal(summary.historicalLeases.length, 1);
  assert.equal(summary.primaryLease?.id, "pending-lease");
});

test("error status helper preserves not-found handling", () => {
  assert.equal(getLandlordRenterErrorStatus({ status: 404 }), 404);
  assert.equal(getLandlordRenterErrorStatus(new Error("plain error")), undefined);
  assert.equal(getLandlordRenterErrorStatus(null), undefined);
});

test("contract links only allow http and https URLs", () => {
  assert.equal(
    toSafeHttpUrl("https://example.test/lease-2.pdf"),
    "https://example.test/lease-2.pdf",
  );
  assert.equal(
    toSafeHttpUrl("http://example.test/lease-2.pdf"),
    "http://example.test/lease-2.pdf",
  );
  assert.equal(
    toSafeHttpUrl("/uploads/lease-2.pdf"),
    "/uploads/lease-2.pdf",
  );
  assert.equal(toSafeHttpUrl("//evil.example/lease.pdf"), null);
  assert.equal(toSafeHttpUrl("javascript:alert(1)"), null);
  assert.equal(toSafeHttpUrl("data:text/html,unsafe"), null);
  assert.equal(toSafeHttpUrl("not a url"), null);
  assert.equal(toSafeHttpUrl(null), null);
  assert.equal(toSafeHttpUrl(undefined), null);
});

test("maps pagination and empty phone numbers without inventing values", () => {
  const page = mapLandlordRentersPage({
    renters: [{ ...renterDto, phoneNumber: null }],
    pagination: { total: 1, page: 2, limit: 6, totalPages: 1 },
  });

  assert.deepEqual(page.pagination, {
    total: 1,
    page: 2,
    limit: 6,
    totalPages: 1,
  });
  assert.equal(page.renters[0].phone, "");
});

test("maps non-confidential renter profile fields and normalizes blanks", () => {
  const renter = mapLandlordRenter({
    ...renterDto,
    email: "john.renter@example.test",
    country: "Rwanda",
    city: "Kigali",
    province: "Kigali City",
    district: "GASABO",
    sector: "Kimironko",
    cell: "  ",
    address: "KG 11 Ave",
    createdAt: "2025-11-10T09:00:00.000Z",
    associatedAt: "2026-01-15T10:30:00.000Z",
  });

  assert.equal(renter.email, "john.renter@example.test");
  assert.equal(renter.cell, null);
  assert.equal(renter.address, "KG 11 Ave");
  assert.equal(renter.createdAt, "2025-11-10T09:00:00.000Z");
  assert.equal(
    formatRenterLocation(renter),
    "Kimironko, Gasabo, Kigali, Kigali City, Rwanda",
  );

  const legacy = mapLandlordRenter(renterDto);
  assert.equal(legacy.email, null);
  assert.equal(formatRenterLocation(legacy), null);
  assert.equal("nationalId" in legacy, false);
});

test("renters list and detail use the backend read hooks instead of the mock store", async () => {
  const listSource = await readFile(
    new URL(
      "../components/dashboard/landlord/renters/RentersListContainer.tsx",
      import.meta.url,
    ),
    "utf8",
  );
  const detailSource = await readFile(
    new URL(
      "../components/dashboard/landlord/renters/RenterDetailView.tsx",
      import.meta.url,
    ),
    "utf8",
  );
  const apiSource = await readFile(
    new URL("../lib/api/landlord-renters.api.ts", import.meta.url),
    "utf8",
  );
  const hooksSource = await readFile(
    new URL("../hooks/query/landlord-renters.hooks.ts", import.meta.url),
    "utf8",
  );

  assert.match(listSource, /useLandlordRenters/);
  assert.match(detailSource, /useLandlordRenter/);
  assert.doesNotMatch(listSource, /useLandlordWorkspace/);
  assert.doesNotMatch(detailSource, /useLandlordWorkspace/);
  assert.doesNotMatch(detailSource, /RentalIssue|issues/);

  assert.match(apiSource, /\/api\/landlord/);
  assert.match(apiSource, /landlordBase\}\/renters/);
  assert.match(apiSource, /encodeURIComponent\(renterId\)/);
  assert.match(hooksSource, /keepPreviousData/);
  assert.match(hooksSource, /landlordRenterKeys\.detail\(renterId\)/);
});
