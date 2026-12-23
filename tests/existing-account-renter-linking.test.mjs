import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  mapLandlordManualRenterResponse,
} from "../mappers/registration.mapper.ts";
import {
  LandlordRenterInvitationError,
  RegistrationLinkingConflictError,
  resolveInvitationFeedbackDisplayState,
} from "../utils/renter-invitation.ts";

const activationHookSource = await readFile(new URL("../hooks/useRenterInvitationActivation.ts", import.meta.url), "utf8");
const activationViewSource = await readFile(new URL("../components/platform/auth/invitation/RenterInvitationActivation.tsx", import.meta.url), "utf8");
const feedbackSource = await readFile(new URL("../components/dashboard/landlord/renters/invitation/RenterInvitationFeedback.tsx", import.meta.url), "utf8");
const actionBarSource = await readFile(new URL("../components/dashboard/landlord/renters/invitation/RenterInvitationActionBar.tsx", import.meta.url), "utf8");
const pendingListSource = await readFile(new URL("../components/dashboard/landlord/renters/onboarding/PendingInvitationsList.tsx", import.meta.url), "utf8");
const registrationStepHookSource = await readFile(new URL("../hooks/useRenterRegistrationStep.ts", import.meta.url), "utf8");
const enAuth = JSON.parse(await readFile(new URL("../messages/en/auth.json", import.meta.url), "utf8"));
const rwAuth = JSON.parse(await readFile(new URL("../messages/rw/auth.json", import.meta.url), "utf8"));
const enLandlord = JSON.parse(await readFile(new URL("../messages/en/landlord.json", import.meta.url), "utf8"));
const rwLandlord = JSON.parse(await readFile(new URL("../messages/rw/landlord.json", import.meta.url), "utf8"));

test("7 & 8 & 9: manual registration maps HTTP 202 pending-consent, HTTP 200 replay, and HTTP 201 new-user ACTIVE", () => {
  const pending202 = mapLandlordManualRenterResponse({
    data: {
      success: true,
      data: {
        requestId: "req-manual-202",
        outcome: "CREATED",
        replayed: false,
        associationStatus: "PENDING_CONSENT",
        accountStatus: "EXISTING_ACCOUNT_CONSENT_REQUIRED",
        emailStatus: "QUEUED",
      },
    },
  });
  assert.deepEqual(pending202, {
    requestId: "req-manual-202",
    outcome: "CREATED",
    replayed: false,
    associationStatus: "PENDING_CONSENT",
    accountStatus: "EXISTING_ACCOUNT_CONSENT_REQUIRED",
    emailStatus: "QUEUED",
  });

  const replay200 = mapLandlordManualRenterResponse({
    data: {
      success: true,
      data: {
        requestId: "req-manual-202",
        outcome: "IDEMPOTENT_REPLAY",
        replayed: true,
        associationStatus: "PENDING_CONSENT",
        accountStatus: "EXISTING_ACCOUNT_CONSENT_REQUIRED",
        emailStatus: "ALREADY_QUEUED",
      },
    },
  });
  assert.equal(replay200?.associationStatus, "PENDING_CONSENT");
  assert.equal(replay200?.replayed, true);

  const newPending = mapLandlordManualRenterResponse({
    data: { success: true, data: {
      requestId: "req-manual-new-pending", outcome: "CREATED", replayed: false,
      associationStatus: "PENDING_CONSENT", accountStatus: "PENDING_ACTIVATION", emailStatus: "QUEUED",
    } },
  });
  assert.equal(newPending?.associationStatus, "PENDING_CONSENT");
  assert.equal(newPending?.accountStatus, "PENDING_ACTIVATION");

  const new201 = mapLandlordManualRenterResponse({
    data: {
      success: true,
      data: {
        requestId: "req-manual-201",
        renterId: "renter-new-1",
        outcome: "CREATED",
        replayed: false,
        associationStatus: "ACTIVE",
        accountStatus: "PENDING_ACTIVATION",
      },
    },
  });
  assert.equal(new201?.associationStatus, "ACTIVE");
  if (new201?.associationStatus === "ACTIVE") {
    assert.equal(new201.renterId, "renter-new-1");
  }

  assert.equal(
    resolveInvitationFeedbackDisplayState({
      method: "manual",
      replayed: false,
      outcome: "CREATED",
      associationStatus: "PENDING_CONSENT",
    }),
    "manualPendingConsent",
  );
  assert.equal(
    resolveInvitationFeedbackDisplayState({
      method: "manual",
      replayed: true,
      outcome: "IDEMPOTENT_REPLAY",
      associationStatus: "PENDING_CONSENT",
    }),
    "manualPendingConsentReplayed",
  );
  assert.match(registrationStepHookSource, /associationStatus === "PENDING_CONSENT"\) onInvitationStarted\(data\.requestId\)/);
});

test("10: backend error codes map accurately without collapsing every 409 to IDENTITY_CONFLICT", async () => {
  const serviceSource = await readFile(new URL("../services/registration.service.ts", import.meta.url), "utf8");
  assert.match(serviceSource, /getRenterInvitationContextRequest/);
  assert.match(serviceSource, /if \(code === "ALREADY_ASSOCIATED"\)/);
  assert.match(serviceSource, /if \(code === "SELF_RENTING_NOT_ALLOWED"\)/);
  assert.match(serviceSource, /return new LandlordRenterInvitationError\("UNEXPECTED_RESPONSE", message, \{ status \}\);\s*\}/);
  assert.equal(new RegistrationLinkingConflictError("ALREADY_ASSOCIATED", "Already linked").code, "ALREADY_ASSOCIATED");
  assert.equal(new LandlordRenterInvitationError("SELF_RENTING_NOT_ALLOWED", "Self rent").code, "SELF_RENTING_NOT_ALLOWED");
});

test("11: pending consent is visually distinct from active renters and hides active-only actions", () => {
  assert.match(feedbackSource, /result\.method === "manual" && result\.data\.associationStatus === "ACTIVE"/);
  assert.match(actionBarSource, /isManualActive && renterId/);
  assert.match(pendingListSource, /pendingConsentBadge/);
});

test("EN and RW translation parity for all new Stage B keys", () => {
  const authKeys = [
    "stages.loading.title",
    "stages.loading.description",
    "stages.confirm.title",
    "stages.confirm.description",
    "existingAccountSuccess",
    "goToRenterWorkspace",
    "existingConsent",
    "newAccountConsent",
    "confirmRegistration",
    "resendLink",
    "identityRequired",
    "consentRequired",
    "alreadyAssociated",
    "selfRentingNotAllowed",
    "identityConflict",
  ];
  const getPath = (obj, path) =>
    path.split(".").reduce((acc, k) => (acc && typeof acc === "object" ? acc[k] : undefined), obj);

  for (const key of authKeys) {
    assert.equal(typeof getPath(enAuth.invitationActivation, key), "string", `Missing EN auth.invitationActivation.${key}`);
    assert.equal(typeof getPath(rwAuth.invitationActivation, key), "string", `Missing RW auth.invitationActivation.${key}`);
  }

  const landlordKeys = [
    "invitation.errors.alreadyAssociated",
    "invitation.errors.selfRentingNotAllowed",
    "invitation.errors.identityConflict",
    "invitation.states.manualPendingConsent.title",
    "invitation.states.manualPendingConsent.description",
    "invitation.states.manualPendingConsentReplayed.title",
    "invitation.states.manualPendingConsentReplayed.description",
    "onboarding.pendingList.pendingConsentBadge",
  ];
  for (const key of landlordKeys) {
    assert.equal(typeof getPath(enLandlord.renters, key), "string", `Missing EN renters.${key}`);
    assert.equal(typeof getPath(rwLandlord.renters, key), "string", `Missing RW renters.${key}`);
  }
  assert.equal(
    enLandlord.renters.invitation.errors.identityConflict,
    "This email address is already associated with an Urugo account. Please check the renter's email address or National ID and try again.",
  );
  assert.match(rwLandlord.renters.invitation.errors.identityConflict, /imeri/i);
});

test("Strict Mode regression: invitation initialization preserves the captured target and shares one context request", () => {
  assert.match(activationHookSource, /const pendingTargetRef = useRef<\{ requestId: string; capability: string \} \| null>\(null\)/);
  assert.match(activationHookSource, /const contextPromiseRef = useRef<\{ key: string; promise: Promise<RenterInvitationContext> \} \| null>\(null\)/);
  assert.match(activationHookSource, /if \(parsed\.status === "valid"\) pendingTargetRef\.current = parsed/);
  assert.match(activationHookSource, /const target = pendingTargetRef\.current/);
  assert.match(activationHookSource, /if \(contextPromiseRef\.current\?\.key !== key\)/);
});

test("manual new-account responses remain pending until the renter follows the email link", () => {
  assert.match(registrationStepHookSource, /if \(data\.associationStatus === "PENDING_CONSENT"\)/);
  assert.match(activationHookSource, /setStage\("complete"\)/);
  assert.match(activationViewSource, /landlordContext/);
});
