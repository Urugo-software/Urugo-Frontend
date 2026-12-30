import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  MODERATION_STATUS_LABELS,
  REPORT_CATEGORY_LABELS,
  REPORT_CATEGORY_OPTIONS,
  REPORT_STATUS_LABELS,
  REPORT_STATUS_OPTIONS,
  deriveLandlordAccountStatus,
  formatModerationActionLabel,
  formatModerationDate,
  mapEvidenceUrl,
} from "../utils/admin-moderation.ts";

test("moderation enum options and labels cover every backend status and category", () => {
  assert.deepEqual(REPORT_STATUS_OPTIONS.map((o) => o.value), [
    "OPEN",
    "UNDER_REVIEW",
    "ESCALATED",
    "RESOLVED",
    "DISMISSED",
  ]);
  for (const opt of REPORT_STATUS_OPTIONS) {
    assert.equal(REPORT_STATUS_LABELS[opt.value], opt.label);
  }
  assert.deepEqual(REPORT_CATEGORY_OPTIONS.map((o) => o.value), [
    "MISLEADING_INFORMATION",
    "DUPLICATE_LISTING",
    "FRAUD_SCAM",
    "INAPPROPRIATE_CONTENT",
    "UNAVAILABLE_PROPERTY",
  ]);
  for (const opt of REPORT_CATEGORY_OPTIONS) {
    assert.equal(REPORT_CATEGORY_LABELS[opt.value], opt.label);
  }
  assert.equal(MODERATION_STATUS_LABELS.ACTIVE, "Published");
  assert.equal(MODERATION_STATUS_LABELS.PAUSED, "Paused");
  assert.equal(MODERATION_STATUS_LABELS.REMOVED, "Removed");
});

test("moderation helpers format actions, dates, account status, and evidence URLs", () => {
  assert.equal(formatModerationActionLabel("CLARIFICATION_REQUESTED"), "Clarification Requested");
  assert.equal(formatModerationActionLabel("PROPERTY_REMOVED"), "Property Removed");
  assert.equal(deriveLandlordAccountStatus({ isActive: true, banned: false }), "Active");
  assert.equal(deriveLandlordAccountStatus({ isActive: false, banned: false }), "Suspended");
  assert.equal(deriveLandlordAccountStatus({ isActive: true, banned: true }), "Suspended");
  assert.equal(mapEvidenceUrl("https://cdn.example/proof.pdf?v=1", 0).fileType, "document");
  assert.equal(mapEvidenceUrl("https://cdn.example/proof.webp", 1).fileType, "image");
  assert.match(formatModerationDate("2026-12-27T12:00:00.000Z"), /2026/);
});

test("live moderation views use backend hooks and never reference mock store or reporterUserId", () => {
  const queueSrc = readFileSync(
    new URL("../components/dashboard/admin/moderation/AdminModerationQueueView.tsx", import.meta.url),
    "utf8",
  );
  const detailSrc = readFileSync(
    new URL("../components/dashboard/admin/moderation/AdminModerationDetailView.tsx", import.meta.url),
    "utf8",
  );
  const relatedSrc = readFileSync(
    new URL("../components/dashboard/admin/moderation/ModerationRelatedSection.tsx", import.meta.url),
    "utf8",
  );

  for (const src of [queueSrc, detailSrc, relatedSrc]) {
    assert.equal(src.includes("admin-moderation-store"), false);
    assert.equal(src.includes("admin-moderation-fixtures"), false);
    assert.equal(src.includes("reporterUserId"), false);
  }
  assert.ok(queueSrc.includes("useModerationReportsQuery"));
  assert.ok(detailSrc.includes("useModerationReportDetailQuery"));
  assert.ok(detailSrc.includes("useModerationDecisionMutation"));
  assert.ok(detailSrc.includes("useRestoreModeratedPropertyMutation"));
});

test("EN and RW admin.moderation.phase1 translation keys stay in complete parity", () => {
  const en = JSON.parse(readFileSync(new URL("../messages/en/admin.json", import.meta.url), "utf8"));
  const rw = JSON.parse(readFileSync(new URL("../messages/rw/admin.json", import.meta.url), "utf8"));
  const enKeys = Object.keys(en.moderation.phase1).sort();
  const rwKeys = Object.keys(rw.moderation.phase1).sort();
  assert.deepEqual(enKeys, rwKeys);
  assert.deepEqual(Object.keys(en.moderation.phase1.stats).sort(), Object.keys(rw.moderation.phase1.stats).sort());
});

test("Phase 3E admin moderation UI renders response evidence, unit context, pending clarification guard, and real toast", () => {
  const detailSrc = readFileSync(
    new URL("../components/dashboard/admin/moderation/AdminModerationDetailView.tsx", import.meta.url),
    "utf8",
  );
  const actionsSrc = readFileSync(
    new URL("../components/dashboard/admin/moderation/ModerationActionsPanel.tsx", import.meta.url),
    "utf8",
  );
  const clarifyListSrc = readFileSync(
    new URL("../components/dashboard/admin/moderation/ModerationClarificationList.tsx", import.meta.url),
    "utf8",
  );

  assert.equal(detailSrc.includes("simulatedToast"), false);
  assert.ok(detailSrc.includes("actionAppliedToast"));
  assert.ok(detailSrc.includes("report.unitId"));
  assert.ok(actionsSrc.includes("hasPendingClarification"));
  assert.ok(clarifyListSrc.includes("responseEvidenceUrls"));
  assert.ok(clarifyListSrc.includes("submittedAt"));
});
