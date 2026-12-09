import assert from "node:assert/strict";
import test from "node:test";
import { getStatusTranslationKey } from "../i18n/status-map.ts";
import {
  formatInquiryTimestampKigali,
  mapLandlordInquiry,
  mapLandlordInquiryReply,
} from "../utils/landlord-inquiries.ts";

test("mapLandlordInquiry normalizes backend DTO fields and preserves nullable contact details", () => {
  const mapped = mapLandlordInquiry({
    id: "inq-1",
    propertyId: "prop-1",
    property: {
      id: "prop-1",
      title: "Kimironko Heights",
      district: "Gasabo",
      sector: "Kimironko",
      property_type: "APARTMENT",
    },
    name: "Jane Doe",
    phone: "+250788123456",
    email: "jane@example.com",
    message: "Is this apartment still available?",
    status: "NEW",
    createdAt: "2026-12-04T10:30:00.000Z",
    replies: null,
  });

  assert.equal(mapped.id, "inq-1");
  assert.equal(mapped.propertyId, "prop-1");
  assert.equal(mapped.propertyTitle, "Kimironko Heights");
  assert.equal(mapped.propertyLocation, "Kimironko, Gasabo");
  assert.equal(mapped.propertyType, "APARTMENT");
  assert.equal(mapped.visitorName, "Jane Doe");
  assert.equal(mapped.visitorPhone, "+250788123456");
  assert.equal(mapped.visitorEmail, "jane@example.com");
  assert.equal(mapped.status, "NEW");
  assert.equal(mapped.replies, null);
});

test("mapLandlordInquiry maps persisted replies when provided by backend", () => {
  const mapped = mapLandlordInquiry({
    id: "inq-2",
    propertyId: "prop-2",
    propertyTitle: "Kabeza Villa",
    senderName: "Olivier",
    message: "Can I visit tomorrow?",
    status: "REPLIED",
    createdAt: "2026-12-04T09:00:00.000Z",
    replies: [
      {
        id: "rep-1",
        message: "Yes, tomorrow at 10:00 works.",
        sender: "LANDLORD",
        createdAt: "2026-12-04T09:30:00.000Z",
      },
    ],
  });

  assert.equal(mapped.replies?.length, 1);
  assert.deepEqual(
    mapped.replies?.[0],
    mapLandlordInquiryReply({
      id: "rep-1",
      message: "Yes, tomorrow at 10:00 works.",
      sender: "LANDLORD",
      createdAt: "2026-12-04T09:30:00.000Z",
    }),
  );
  assert.equal(mapped.replies?.[0].isLandlord, true);
});

test("formatInquiryTimestampKigali formats UTC timestamps in Africa/Kigali (UTC+2)", () => {
  const formatted = formatInquiryTimestampKigali(
    "2026-12-04T10:15:00.000Z",
    "en",
  );
  assert.match(formatted, /12:15/);
  assert.match(formatted, /04 Dec 2026/);
});

test("status-map resolves all backend inquiry statuses", () => {
  for (const status of ["NEW", "READ", "REPLIED", "ARCHIVED"]) {
    assert.ok(
      getStatusTranslationKey(status),
      `Expected translation key for ${status}`,
    );
  }
});
