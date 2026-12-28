import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  buildClarificationFormData,
  canRespondToClarification,
  countPendingClarifications,
  getEffectiveClarificationStatus,
  isClarificationPastDue,
  mapClarificationErrorKey,
  validateClarificationFiles,
  validateClarificationResponse,
} from "../utils/landlord-clarifications.ts";

test("clarification response and file validation enforce backend contract", () => {
  assert.equal(validateClarificationResponse("   "), "required");
  assert.equal(validateClarificationResponse("too short"), "tooShort");
  assert.equal(validateClarificationResponse("a".repeat(2001)), "tooLong");
  assert.equal(validateClarificationResponse("Updated photos and details provided."), null);

  const okPdf = { type: "application/pdf", size: 1024 };
  assert.equal(validateClarificationFiles([], []), null);
  assert.equal(validateClarificationFiles([okPdf, okPdf, okPdf, okPdf], [okPdf]), null);
  assert.equal(validateClarificationFiles([okPdf, okPdf, okPdf, okPdf, okPdf], [okPdf]), "tooManyFiles");
  assert.equal(validateClarificationFiles([], [{ type: "text/plain", size: 100 }]), "invalidFileType");
  assert.equal(validateClarificationFiles([], [{ type: "image/png", size: 6 * 1024 * 1024 }]), "fileTooLarge");

  const fd = buildClarificationFormData({ response: "  Here is my explanation.  " });
  assert.equal(fd.get("response"), "Here is my explanation.");
});

test("clarification lifecycle and deadline guards block expired or non-pending requests", () => {
  const now = new Date("2026-12-28T12:00:00.000Z").getTime();
  const future = "2027-01-04T12:00:00.000Z";
  const past = "2026-12-20T12:00:00.000Z";

  assert.equal(isClarificationPastDue(future, now), false);
  assert.equal(isClarificationPastDue(past, now), true);
  assert.equal(canRespondToClarification("PENDING", future, now), true);
  assert.equal(canRespondToClarification("PENDING", past, now), false);
  assert.equal(canRespondToClarification("EXPIRED", future, now), false);
  assert.equal(canRespondToClarification("SUBMITTED", future, now), false);
  assert.equal(canRespondToClarification("REVIEWED", future, now), false);
  assert.equal(getEffectiveClarificationStatus("PENDING", past, now), "EXPIRED");
  assert.equal(getEffectiveClarificationStatus("SUBMITTED", past, now), "SUBMITTED");

  assert.equal(
    countPendingClarifications(
      [
        { status: "PENDING", dueAt: future },
        { status: "PENDING", dueAt: past },
        { status: "SUBMITTED", dueAt: future },
        { status: "REVIEWED", dueAt: future },
        { status: "EXPIRED", dueAt: past },
      ],
      now,
    ),
    1,
  );
});

test("clarification errors map safely and shared nav exposes /landlord/clarifications to all plans", () => {
  assert.equal(mapClarificationErrorKey(400), "errorInvalid");
  assert.equal(mapClarificationErrorKey(401), "errorUnauthorized");
  assert.equal(mapClarificationErrorKey(403), "errorUnauthorized");
  assert.equal(mapClarificationErrorKey(404), "errorNotFound");
  assert.equal(mapClarificationErrorKey(409), "errorConflict");
  assert.equal(mapClarificationErrorKey(500), "errorNetwork");

  const dashboardData = readFileSync(new URL("../data/dashboard-data.ts", import.meta.url), "utf8");
  const sharedBaseMatch = dashboardData.match(/const\s+sharedBase[\s\S]*?\];/);
  assert.ok(sharedBaseMatch, "sharedBase navigation array should exist in data/dashboard-data.ts");
  assert.ok(
    sharedBaseMatch[0].includes('href: "/landlord/clarifications"'),
    "/landlord/clarifications must be in sharedBase so both Listing-Only and Managed landlords see it",
  );
  assert.ok(
    sharedBaseMatch[0].includes('labelKey: "clarifications"'),
    "clarifications nav item should use labelKey for EN/RW parity",
  );
});

test("EN and RW landlord.clarifications translations stay in complete parity", () => {
  const en = JSON.parse(readFileSync(new URL("../messages/en/landlord.json", import.meta.url), "utf8"));
  const rw = JSON.parse(readFileSync(new URL("../messages/rw/landlord.json", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(en.clarifications).sort(), Object.keys(rw.clarifications).sort());
  for (const nested of ["filters", "status", "moderationStatus", "moderationHelp", "categories"]) {
    assert.deepEqual(
      Object.keys(en.clarifications[nested]).sort(),
      Object.keys(rw.clarifications[nested]).sort(),
    );
  }
});
