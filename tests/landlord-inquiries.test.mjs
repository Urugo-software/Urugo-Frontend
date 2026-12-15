import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { getStatusTranslationKey } from "../i18n/status-map.ts";
import {
  generateInquiryReplyIdempotencyKey,
  getClampedInquiryPage,
  mapLandlordInquiry,
  mapLandlordInquiryReply,
  resolveInquiryContactVisibility,
  resolveInquiryPage,
} from "../utils/landlord-inquiries.ts";

const rootDir = process.cwd();
const read = (rel) => readFileSync(path.join(rootDir, rel), "utf8");
const json = (locale, file) => JSON.parse(read(`messages/${locale}/${file}.json`));

test("mapLandlordInquiry maps backend DTO fields, replyCount, deleted property state, and deliveryStatus", () => {
  const listMapped = mapLandlordInquiry({
    id: "inq-1",
    propertyId: "prop-1",
    unitId: "unit-1",
    unitNameSnapshot: "Unit 2B",
    landlordId: "ll-1",
    senderName: "Jane Doe",
    senderPhone: "+250788123456",
    senderEmail: "jane@example.com",
    message: "Is this apartment still available?",
    status: "NEW",
    createdAt: "2026-12-15T10:30:00.000Z",
    updatedAt: "2026-12-15T10:30:00.000Z",
    property: {
      id: "prop-1",
      title: "Kimironko Heights",
      address: "KG 12 Ave",
      city: "Kigali",
      district: "GASABO",
      deletedAt: "2026-12-14T00:00:00.000Z",
    },
    _count: { replies: 2 },
  });

  assert.equal(listMapped.propertyTitle, "Kimironko Heights");
  assert.equal(listMapped.propertyLocation, "KG 12 Ave, GASABO, Kigali");
  assert.equal(listMapped.propertyDeleted, true);
  assert.equal(listMapped.unitName, "Unit 2B");
  assert.equal(listMapped.replyCount, 2);
  assert.equal(listMapped.replies, null);

  const reply = mapLandlordInquiryReply({
    id: "rep-1",
    body: "Yes, tomorrow at 10:00 works.",
    deliveryStatus: "SENT",
    sentAt: "2026-12-15T11:00:00.000Z",
    createdAt: "2026-12-15T10:59:00.000Z",
  });
  assert.equal(reply.deliveryStatus, "SENT");
  assert.equal(reply.sentAt, "2026-12-15T11:00:00.000Z");

  const keyA = generateInquiryReplyIdempotencyKey();
  const keyB = generateInquiryReplyIdempotencyKey();
  assert.ok(keyA.startsWith("irep-"));
  assert.notEqual(keyA, keyB);
});

test("status-map and EN/RW translations cover all inquiry and delivery statuses", () => {
  for (const status of ["NEW", "READ", "REPLIED", "ARCHIVED"]) {
    assert.ok(getStatusTranslationKey(status), `Missing status-map entry for ${status}`);
  }

  for (const locale of ["en", "rw"]) {
    const common = json(locale, "common");
    assert.ok(common.statuses.read, `${locale} missing common.statuses.read`);
    const inq = json(locale, "landlord").inquiries;
    for (const key of [
      "allProperties",
      "markAsRead",
      "toastMarkedRead",
      "archiveConfirmTitle",
      "replyArchivedNotice",
      "loadingInquiries",
      "detailError",
      "openProperty",
      "propertyDeleted",
      "deliveredAt",
    ]) {
      assert.ok(inq[key], `${locale} missing landlord.inquiries.${key}`);
    }
    for (const ds of ["PENDING", "PROCESSING", "RETRY", "SENT", "FAILED"]) {
      assert.ok(inq.deliveryStatuses?.[ds], `${locale} missing deliveryStatuses.${ds}`);
    }
  }
});

test("inquiry components stay <= 120 lines, use real Stage B hooks, server-side search, delivery status, and no mock store", () => {
  const files = [
    "components/dashboard/landlord/inquiries/InquiryContactMethods.tsx",
    "components/dashboard/landlord/inquiries/InquiryDetailHeader.tsx",
    "components/dashboard/landlord/inquiries/InquiryDetailPanel.tsx",
    "components/dashboard/landlord/inquiries/InquiryFilters.tsx",
    "components/dashboard/landlord/inquiries/InquiryList.tsx",
    "components/dashboard/landlord/inquiries/InquiryPageHeader.tsx",
    "components/dashboard/landlord/inquiries/InquiryReplyForm.tsx",
    "components/dashboard/landlord/inquiries/InquiryReplyThread.tsx",
    "components/dashboard/landlord/inquiries/InquiryResults.tsx",
    "components/dashboard/landlord/inquiries/LandlordInquiriesView.tsx",
  ];
  for (const rel of files) {
    const src = read(rel);
    const lines = src.split(/\r?\n/).length;
    assert.ok(lines <= 120, `${rel} has ${lines} lines (must be <= 120)`);
    assert.equal(src.includes("useLandlordWorkspace"), false, `${rel} must not use mock store`);
    assert.equal(src.includes("text-[10px]"), false, `${rel} must not use sub-12.5px typography`);
    assert.equal(src.includes("text-[11px]"), false, `${rel} must not use sub-12.5px typography`);
  }

  const viewSrc = read("components/dashboard/landlord/inquiries/LandlordInquiriesView.tsx");
  assert.match(viewSrc, /useDebouncedValue/);
  assert.match(viewSrc, /search:\s*debouncedSearch/);
  assert.match(viewSrc, /resolveInquiryPage/);
  assert.match(viewSrc, /getClampedInquiryPage/);
  assert.match(viewSrc, /onSearchChange=\{setSearch\}/);
  assert.match(viewSrc, /!inquiriesQuery\.isFetching && !inquiriesQuery\.isPlaceholderData/);

  const headerSrc = read("components/dashboard/landlord/inquiries/InquiryPageHeader.tsx");
  assert.match(headerSrc, /useLandlordProfile/);
  assert.match(headerSrc, /useLandlordContactVisibility/);
  assert.match(headerSrc, /resolveInquiryContactVisibility/);
  assert.equal(headerSrc.includes("?? false"), false);

  const detailHeaderSrc = read("components/dashboard/landlord/inquiries/InquiryDetailHeader.tsx");
  assert.match(detailHeaderSrc, /propertyDeleted/);
  assert.equal(detailHeaderSrc.includes("/edit`"), false);

  const threadSrc = read("components/dashboard/landlord/inquiries/InquiryReplyThread.tsx");
  assert.match(threadSrc, /formatDateTimeLocalized/);
  assert.match(threadSrc, /deliveryStatuses\./);
  assert.match(threadSrc, /reply\.sentAt/);

  const hooksSrc = read("hooks/query/landlord-inquiries.hooks.ts");
  assert.match(hooksSrc, /keepPreviousData/);
  assert.equal(hooksSrc.includes("landlordInquiryKeys.detail(variables.id)"), false);

  const apiSrc = read("lib/api/landlord-inquiries.api.ts");
  assert.match(apiSrc, /Idempotency-Key/);
  assert.match(apiSrc, /LandlordInquiryStatusUpdateResultDto/);
});

test("resolveInquiryPage coordinates debounced search with page reset without duplicate intermediate requests", () => {
  const requests = [];
  const recordIfChanged = (pageState, debouncedSearch) => {
    const page = resolveInquiryPage(pageState, debouncedSearch);
    const key = `${page}|${debouncedSearch}`;
    if (requests[requests.length - 1] !== key) requests.push(key);
    return page;
  };

  // Start on page 2 with empty search
  let pageState = { page: 2, forSearch: "" };
  assert.equal(recordIfChanged(pageState, ""), 2);

  // User types "kim" while on page 2 -> during debounce window, debouncedSearch is still ""
  // No intermediate page-1 unfiltered request is emitted
  assert.equal(recordIfChanged(pageState, ""), 2);
  assert.deepEqual(requests, ["2|"]);

  // Debounce settles to "kim" -> single transition directly to page 1 with "kim"
  assert.equal(recordIfChanged(pageState, "kim"), 1);
  assert.deepEqual(requests, ["2|", "1|kim"]);

  // Normal pagination while search is unchanged works normally
  pageState = { page: 2, forSearch: "kim" };
  assert.equal(recordIfChanged(pageState, "kim"), 2);
  assert.deepEqual(requests, ["2|", "1|kim", "2|kim"]);

  // Clearing search settles to "" -> single transition directly to page 1 with ""
  assert.equal(recordIfChanged(pageState, ""), 1);
  assert.deepEqual(requests, ["2|", "1|kim", "2|kim", "1|"]);
});

test("resolveInquiryContactVisibility hides badge on loading, error, or missing data and preserves real boolean values", () => {
  // Loading states -> null (never silently falls back to showPublicContact: false)
  assert.equal(
    resolveInquiryContactVisibility({ isSuccess: false, data: undefined }, { isSuccess: false, data: undefined }),
    null,
  );
  // Failed visibility query even when profile succeeded -> null
  assert.equal(
    resolveInquiryContactVisibility(
      { isSuccess: true, data: { phoneNumber: "+250788000000", email: "ll@example.com" } },
      { isSuccess: false, data: undefined },
    ),
    null,
  );
  // Failed profile query even when visibility succeeded -> null
  assert.equal(
    resolveInquiryContactVisibility(
      { isSuccess: false, data: undefined },
      { isSuccess: true, data: { showPublicContact: true } },
    ),
    null,
  );
  // Missing showPublicContact boolean -> null
  assert.equal(
    resolveInquiryContactVisibility(
      { isSuccess: true, data: { phoneNumber: null, email: "ll@example.com" } },
      { isSuccess: true, data: {} },
    ),
    null,
  );
  // Both succeeded with true
  assert.deepEqual(
    resolveInquiryContactVisibility(
      { isSuccess: true, data: { phoneNumber: "+250788000000", email: "ll@example.com" } },
      { isSuccess: true, data: { showPublicContact: true } },
    ),
    { showPublicContact: true, phoneNumber: "+250788000000", email: "ll@example.com" },
  );
  // Both succeeded with explicit false
  assert.deepEqual(
    resolveInquiryContactVisibility(
      { isSuccess: true, data: { phoneNumber: null, email: "ll@example.com" } },
      { isSuccess: true, data: { showPublicContact: false } },
    ),
    { showPublicContact: false, phoneNumber: null, email: "ll@example.com" },
  );
});

test("getClampedInquiryPage clamps emptied pages to the last valid page and never drops below 1", () => {
  // Last item archived on page 2 -> totalPages drops to 1 -> clamp to 1
  assert.equal(getClampedInquiryPage(2, 1), 1);
  // Last item archived on page 3 -> totalPages drops to 2 -> clamp to 2
  assert.equal(getClampedInquiryPage(3, 2), 2);
  // Empty result set (totalPages=0) never drops below 1
  assert.equal(getClampedInquiryPage(2, 0), 1);
  assert.equal(getClampedInquiryPage(1, 0), 1);
  assert.equal(getClampedInquiryPage(0, 0), 1);
  // Valid pages remain untouched (prevents effect loops)
  assert.equal(getClampedInquiryPage(1, 3), 1);
  assert.equal(getClampedInquiryPage(2, 3), 2);
  assert.equal(getClampedInquiryPage(3, 3), 3);
});
