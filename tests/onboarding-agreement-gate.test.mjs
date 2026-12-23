import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { isAgreementConfirmedByBoth } from "../utils/tenancy-onboarding-core.ts";

const rootDir = process.cwd();

test("isAgreementConfirmedByBoth enforces status, non-legacy current version, and both parties on the same version", () => {
  assert.equal(isAgreementConfirmedByBoth(null), false);
  assert.equal(
    isAgreementConfirmedByBoth({ status: "DRAFT", currentVersionId: "v1", confirmations: [] }),
    false,
  );
  assert.equal(
    isAgreementConfirmedByBoth({
      status: "SENT_FOR_REVIEW",
      currentVersionId: "v1",
      confirmations: [{ party: "LANDLORD", versionId: "v1" }],
    }),
    false,
  );
  assert.equal(
    isAgreementConfirmedByBoth({
      status: "CHANGES_REQUESTED",
      currentVersionId: "v1",
      confirmations: [{ party: "LANDLORD", versionId: "v1" }],
    }),
    false,
  );
  // Mismatched versions rejected
  assert.equal(
    isAgreementConfirmedByBoth({
      status: "CONFIRMED_BY_BOTH",
      currentVersionId: "v2",
      confirmations: [
        { party: "LANDLORD", versionId: "v1" },
        { party: "RENTER", versionId: "v2" },
      ],
    }),
    false,
  );
  // Legacy backfill rejected even when status=CONFIRMED_BY_BOTH
  assert.equal(
    isAgreementConfirmedByBoth({
      status: "CONFIRMED_BY_BOTH",
      currentVersionId: "v1",
      isCurrentVersionLegacy: true,
      confirmations: [
        { party: "LANDLORD", versionId: "v1" },
        { party: "RENTER", versionId: "v1" },
      ],
    }),
    false,
  );
  // Valid dual-party confirmation on the exact current non-legacy version allowed
  assert.equal(
    isAgreementConfirmedByBoth({
      status: "CONFIRMED_BY_BOTH",
      currentVersionId: "v2",
      isCurrentVersionLegacy: false,
      confirmations: [
        { party: "LANDLORD", versionId: "v2" },
        { party: "RENTER", versionId: "v2" },
      ],
    }),
    true,
  );
});

test("Step 5 uses LandlordSignModal, pauses on waiting panel, and never jumps straight to Step 6", () => {
  const step5 = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/renters/onboarding/OnboardingAgreementStep.tsx"),
    "utf8",
  );
  const hook = readFileSync(path.join(rootDir, "hooks/useLandlordTenancyOnboarding.ts"), "utf8");
  assert.match(step5, /LandlordSignModal/);
  assert.match(step5, /OnboardingAgreementWaitingPanel/);
  assert.match(hook, /confirmAndSendLandlordLeaseAgreement/);
  assert.match(hook, /registrationRequestId/);
  assert.match(hook, /updateLandlordLeaseStatus\(activeLeaseId, \{ status: "ACTIVE" \}\)/);
  assert.match(hook, /getLandlordLeaseAgreement\(activeAgreementId\)/);
  assert.doesNotMatch(hook, /handleAgreementNextStep/);
});

test("Step 6 disables final confirm unless agreement is confirmed by both parties on current version", () => {
  const step6 = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/renters/onboarding/OnboardingConfirmStep.tsx"),
    "utf8",
  );
  assert.match(step6, /primaryDisabled=\{!isAgreementReady \|\| isCheckingAgreement\}/);
  assert.match(step6, /agreementRequired/);
});

test("EN and RW agreementWaiting and confirm.agreementRequired keys are in 100% parity", () => {
  const en = JSON.parse(readFileSync(path.join(rootDir, "messages/en/landlord.json"), "utf8"));
  const rw = JSON.parse(readFileSync(path.join(rootDir, "messages/rw/landlord.json"), "utf8"));
  assert.ok(en.renters.onboarding.agreementWaiting && rw.renters.onboarding.agreementWaiting);
  assert.deepEqual(
    Object.keys(en.renters.onboarding.agreementWaiting).sort(),
    Object.keys(rw.renters.onboarding.agreementWaiting).sort(),
  );
  assert.ok(en.renters.onboarding.confirm.agreementRequired);
  assert.ok(rw.renters.onboarding.confirm.agreementRequired);
});
