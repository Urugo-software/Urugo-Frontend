import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const EXPECTED_WORKERS = [
  "registrationEmailWorker",
  "renterRegistrationCompletionEmailWorker",
  "passwordResetEmailWorker",
  "viewingEmailWorker",
  "inquiryReplyEmailWorker",
  "debtEmailWorker",
  "leaseAgreementEmailWorker",
  "paymentEmailWorker",
  "propertyModerationEmailWorker",
  "smsOutboxWorker",
  "cloudinaryCleanupWorker",
  "pendingPaymentExpiryWorker",
  "rollingObligationWorker",
  "rentReminderWorker",
  "clarificationExpiryWorker",
];

function collectLeafKeys(obj, prefix = "") {
  const out = [];
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) out.push(...collectLeafKeys(v, key));
    else out.push(key);
  }
  return out;
}

describe("Developer Tools EN/RW translations and worker labels", () => {
  const en = JSON.parse(readFileSync("messages/en/admin.json", "utf8"));
  const rw = JSON.parse(readFileSync("messages/rw/admin.json", "utf8"));

  it("maintains full EN/RW key parity across admin.developerTools", () => {
    const enKeys = new Set(collectLeafKeys(en.developerTools));
    const rwKeys = new Set(collectLeafKeys(rw.developerTools));
    const missingInRw = [...enKeys].filter((k) => !rwKeys.has(k));
    const missingInEn = [...rwKeys].filter((k) => !enKeys.has(k));
    assert.deepEqual(missingInRw, []);
    assert.deepEqual(missingInEn, []);
  });

  it("provides readable EN and RW labels for all 15 managed workers", () => {
    for (const name of EXPECTED_WORKERS) {
      const enLabel = en.developerTools.jobs.workerNames[name];
      const rwLabel = rw.developerTools.jobs.workerNames[name];
      assert.equal(typeof enLabel, "string", `Missing EN label for ${name}`);
      assert.equal(typeof rwLabel, "string", `Missing RW label for ${name}`);
      assert.notEqual(enLabel, name, `EN label must not equal raw identifier ${name}`);
      assert.notEqual(rwLabel, name, `RW label must not equal raw identifier ${name}`);
    }
    assert.equal(Object.keys(en.developerTools.jobs.workerNames).length, 15);
    assert.equal(Object.keys(rw.developerTools.jobs.workerNames).length, 15);
  });

  it("removes the unverified 30-day retention claim from Sentry free-plan copy", () => {
    assert.equal(/30[- ]day/i.test(en.developerTools.errors.freePlanLimits), false);
    assert.equal(/iminsi\s*30/i.test(rw.developerTools.errors.freePlanLimits), false);
  });
});
