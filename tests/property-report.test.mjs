import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  REPORT_CATEGORIES,
  buildPropertyReportFormData,
  getReportUploadLimits,
  mapPropertyReportErrorKey,
  resolveReportTargetIds,
  validateReportCategory,
  validateReportDescription,
  validateReportFileSelection,
} from "../utils/property-report.ts";

test("report category and description validation enforce exact rules", () => {
  assert.deepEqual([...REPORT_CATEGORIES], [
    "MISLEADING_INFORMATION",
    "DUPLICATE_LISTING",
    "FRAUD_SCAM",
    "INAPPROPRIATE_CONTENT",
    "UNAVAILABLE_PROPERTY",
  ]);
  assert.equal(validateReportCategory("FRAUD_SCAM"), true);
  assert.equal(validateReportCategory("INVALID"), false);
  assert.equal(validateReportDescription("   "), "required");
  assert.equal(validateReportDescription("too short"), "tooShort");
  assert.equal(validateReportDescription("a".repeat(2001)), "tooLong");
  assert.equal(validateReportDescription("Accurate issue description here."), null);
});

test("evidence file limits differ for anonymous (3/3MB) vs authenticated (5/5MB)", () => {
  assert.deepEqual(getReportUploadLimits(false), { maxFiles: 3, maxBytes: 3 * 1024 * 1024, maxMb: 3 });
  assert.deepEqual(getReportUploadLimits(true), { maxFiles: 5, maxBytes: 5 * 1024 * 1024, maxMb: 5 });

  const okPng = { name: "a.png", type: "image/png", size: 1024 };
  assert.equal(validateReportFileSelection([okPng, okPng], [okPng], false), null);
  assert.equal(validateReportFileSelection([okPng, okPng, okPng], [okPng], false), "tooManyFiles");
  assert.equal(validateReportFileSelection([okPng, okPng, okPng, okPng], [okPng], true), null);
  assert.equal(validateReportFileSelection([okPng, okPng, okPng, okPng, okPng], [okPng], true), "tooManyFiles");
  assert.equal(validateReportFileSelection([], [{ name: "x.exe", type: "application/octet-stream", size: 100 }], true), "invalidFileType");
  assert.equal(validateReportFileSelection([], [{ name: "big.jpg", type: "image/jpeg", size: 4 * 1024 * 1024 }], false), "fileTooLarge");
  assert.equal(validateReportFileSelection([], [{ name: "big.jpg", type: "image/jpeg", size: 4 * 1024 * 1024 }], true), null);
});

test("resolveReportTargetIds sends parent propertyId and optional unitId for UNIT listings", () => {
  assert.deepEqual(
    resolveReportTargetIds({ id: "prop-1", listingType: "STANDALONE_PROPERTY", unitId: null }),
    { propertyId: "prop-1" },
  );
  assert.deepEqual(
    resolveReportTargetIds({ id: "sim-1", propertyId: "sim-1", listingType: "SIMILAR_BUILDING", unitId: null }),
    { propertyId: "sim-1" },
  );
  assert.deepEqual(
    resolveReportTargetIds({ id: "unit-9", propertyId: "parent-4", listingType: "UNIT", unitId: "unit-9" }),
    { propertyId: "parent-4", unitId: "unit-9" },
  );
});

test("buildPropertyReportFormData omits unitId when absent and maps HTTP errors cleanly", () => {
  const fd1 = buildPropertyReportFormData({
    category: "MISLEADING_INFORMATION",
    description: "  Wrong bedroom count listed.  ",
  });
  assert.equal(fd1.get("category"), "MISLEADING_INFORMATION");
  assert.equal(fd1.get("description"), "Wrong bedroom count listed.");
  assert.equal(fd1.has("unitId"), false);

  const fd2 = buildPropertyReportFormData({
    category: "UNAVAILABLE_PROPERTY",
    description: "Already rented out.",
    unitId: "unit-2",
  });
  assert.equal(fd2.get("unitId"), "unit-2");

  assert.equal(mapPropertyReportErrorKey(400), "errorInvalid");
  assert.equal(mapPropertyReportErrorKey(404), "errorNotFound");
  assert.equal(mapPropertyReportErrorKey(409), "errorDuplicate");
  assert.equal(mapPropertyReportErrorKey(429), "errorRateLimit");
  assert.equal(mapPropertyReportErrorKey(500), "errorNetwork");
  assert.equal(mapPropertyReportErrorKey(undefined), "errorNetwork");
});

test("EN and RW properties.details.leads.report translations stay in complete parity", () => {
  const en = JSON.parse(readFileSync(new URL("../messages/en/properties.json", import.meta.url), "utf8"));
  const rw = JSON.parse(readFileSync(new URL("../messages/rw/properties.json", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(en.details.leads.report).sort(), Object.keys(rw.details.leads.report).sort());
  assert.deepEqual(Object.keys(en.details.leads.report.categories).sort(), Object.keys(rw.details.leads.report.categories).sort());
});
