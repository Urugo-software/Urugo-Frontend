import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  mapLandlordManualRenterResponse,
} from "../mappers/registration.mapper.ts";
import {
  LandlordRenterInvitationError,
  RegistrationAuthenticationRequiredError,
  RegistrationLinkingConflictError,
  clearPendingInvitationContinuation,
  loadPendingInvitationContinuation,
  resolveInvitationFeedbackDisplayState,
  savePendingInvitationContinuation,
} from "../utils/renter-invitation.ts";
import { resolvePostLoginRoute } from "../utils/workspace-roles.ts";

const activationHookSource = await readFile(new URL("../hooks/useRenterInvitationActivation.ts", import.meta.url), "utf8");
const activationViewSource = await readFile(new URL("../components/platform/auth/invitation/RenterInvitationActivation.tsx", import.meta.url), "utf8");
const verifyFormSource = await readFile(new URL("../components/platform/auth/invitation/InvitationVerifyForm.tsx", import.meta.url), "utf8");
const completeCardSource = await readFile(new URL("../components/platform/auth/invitation/InvitationCompleteCard.tsx", import.meta.url), "utf8");
const authPromptSource = await readFile(new URL("../components/platform/auth/invitation/InvitationAuthPrompt.tsx", import.meta.url), "utf8");
const feedbackSource = await readFile(new URL("../components/dashboard/landlord/renters/invitation/RenterInvitationFeedback.tsx", import.meta.url), "utf8");
const actionBarSource = await readFile(new URL("../components/dashboard/landlord/renters/invitation/RenterInvitationActionBar.tsx", import.meta.url), "utf8");
const pendingListSource = await readFile(new URL("../components/dashboard/landlord/renters/onboarding/PendingInvitationsList.tsx", import.meta.url), "utf8");
const registrationStepHookSource = await readFile(new URL("../hooks/useRenterRegistrationStep.ts", import.meta.url), "utf8");
const enAuth = JSON.parse(await readFile(new URL("../messages/en/auth.json", import.meta.url), "utf8"));
const rwAuth = JSON.parse(await readFile(new URL("../messages/rw/auth.json", import.meta.url), "utf8"));
const enLandlord = JSON.parse(await readFile(new URL("../messages/en/landlord.json", import.meta.url), "utf8"));
const rwLandlord = JSON.parse(await readFile(new URL("../messages/rw/landlord.json", import.meta.url), "utf8"));

test("1 & 2 & 5 & 6: existing landlord/renter & passwordless Google account complete via explicit consent without password creation", () => {
  assert.match(activationHookSource, /getRenterInvitationContext/);
  assert.match(activationHookSource, /accountMode === "EXISTING_ACCOUNT" && !consentChecked/);
  assert.match(activationHookSource, /result\.accountMode === "EXISTING_ACCOUNT"/);
  assert.match(activationHookSource, /setStage\("complete"\)/);

  assert.match(activationHookSource, /queryClient\.fetchQuery\(\{\s*queryKey: AUTH_SESSION_QUERY_KEY/);
  assert.match(verifyFormSource, /requireExplicitConsent/);
  assert.match(verifyFormSource, /consentCheckboxLabel/);
  assert.match(completeCardSource, /isExisting \? "\/renter" : "\/auth\/sign-in"/);
});

test("3 & 4 & 12: unauthenticated sign-in continuation, wrong-account prompt, and capability cleanup", () => {
  // Post-login route allows returning to /auth/activate for customer accounts (both password and Google login).
  assert.equal(
    resolvePostLoginRoute({ id: "u1", role: "LANDLORD", roles: ["LANDLORD"] }, { nextPath: "/auth/activate" }),
    "/auth/activate",
  );
  assert.equal(
    resolvePostLoginRoute({ id: "u2", role: "RENTER", roles: ["RENTER"] }, { nextPath: "/auth/activate" }),
    "/auth/activate",
  );
  assert.equal(
    resolvePostLoginRoute({ id: "u3", role: "ADMIN", roles: ["ADMIN"] }, { nextPath: "/auth/activate" }),
    "/admin",
  );

  // SessionStorage continuation helper round-trips valid entries and clears on demand.
  const store = new Map();
  globalThis.window = {
    sessionStorage: {
      getItem: (k) => store.get(k) ?? null,
      setItem: (k, v) => void store.set(k, v),
      removeItem: (k) => void store.delete(k),
    },
  };
  try {
    const reqId = "req_12345678";
    const cap = "A".repeat(43);
    savePendingInvitationContinuation({ requestId: reqId, capability: cap });
    assert.deepEqual(loadPendingInvitationContinuation(), { requestId: reqId, capability: cap });
    clearPendingInvitationContinuation();
    assert.equal(loadPendingInvitationContinuation(), null);
  } finally {
    delete globalThis.window;
  }

  // Wrong-account & auth-required UI prompts and capability cleanup.
  assert.match(activationHookSource, /setStage\("authRequired"\)/);
  assert.match(activationHookSource, /setStage\("wrongAccount"\)/);
  assert.match(activationHookSource, /router\.push\("\/auth\/sign-in\?next=\/auth\/activate"\)/);
  assert.doesNotMatch(activationHookSource, /sign-in\?[^\n]*capability/);
  assert.match(activationHookSource, /clearPendingInvitationContinuation\(\)/);
  assert.match(activationViewSource, /InvitationAuthPrompt/);
  assert.match(authPromptSource, /switchAccount/);
  assert.match(authPromptSource, /signInToContinue/);
});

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
  assert.match(registrationStepHookSource, /if \(data\.associationStatus === "PENDING_CONSENT"\)\s*\{\s*onInvitationStarted\(data\.requestId\);/);
});

test("10: backend error codes map accurately without collapsing every 409 to IDENTITY_CONFLICT", async () => {
  const serviceSource = await readFile(new URL("../services/registration.service.ts", import.meta.url), "utf8");
  assert.match(serviceSource, /getRenterInvitationContextRequest/);
  assert.match(serviceSource, /if \(code === "ALREADY_ASSOCIATED"\)/);
  assert.match(serviceSource, /if \(code === "SELF_RENTING_NOT_ALLOWED"\)/);
  assert.match(serviceSource, /return new LandlordRenterInvitationError\("UNEXPECTED_RESPONSE", message, \{ status \}\);\s*\}/);
  assert.equal(new RegistrationAuthenticationRequiredError().name, "RegistrationAuthenticationRequiredError");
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
    "steps.confirm",
    "stages.loading.title",
    "stages.loading.description",
    "stages.authRequired.title",
    "stages.authRequired.description",
    "stages.wrongAccount.title",
    "stages.wrongAccount.description",
    "existingAccountSuccess",
    "goToRenterWorkspace",
    "authRequiredNotice",
    "wrongAccountNotice",
    "signInToContinue",
    "switchAccount",
    "cancelInvitation",
    "consentCheckboxLabel",
    "verifyAndConsent",
    "consentRequired",
    "alreadyAssociated",
    "selfRentingNotAllowed",
    "sessionRefreshFailed",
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
});

test("Strict Mode regression: invitation initialization preserves captured target across cleanup and shares one context request", () => {
  assert.match(activationHookSource, /const pendingTargetRef = useRef<PendingInvitationContinuation \| null>\(null\)/);
  assert.match(activationHookSource, /const contextPromiseRef = useRef<\{ key: string; promise: Promise<RenterInvitationContext> \} \| null>\(null\)/);
  assert.match(activationHookSource, /pendingTargetRef\.current = \{\s*requestId: parsed\.requestId,\s*capability: parsed\.capability,\s*\}/);
  assert.match(activationHookSource, /const target = pendingTargetRef\.current \?\? loadPendingInvitationContinuation\(\)/);
  assert.match(activationHookSource, /if \(contextPromiseRef\.current\?\.key !== targetKey\)/);
  // NEW_ACCOUNT capability is not written to sessionStorage during initialization.
  assert.doesNotMatch(
    activationHookSource.slice(
      activationHookSource.indexOf("if (parsed.status === \"valid\")"),
      activationHookSource.indexOf("if (context.accountMode === \"EXISTING_ACCOUNT\")"),
    ),
    /savePendingInvitationContinuation/,
  );
});

test("Session refresh regression: existing-account consent awaits refreshed RENTER session before completing", async () => {
  const authGuardSource = await readFile(new URL("../components/auth/AuthSessionGuard.tsx", import.meta.url), "utf8");
  assert.match(activationHookSource, /const refreshedUser = await queryClient\.fetchQuery\(\{\s*queryKey: AUTH_SESSION_QUERY_KEY,\s*queryFn: \(\) => loadAuthSession\(\),\s*staleTime: 0,\s*\}\)/);
  assert.match(activationHookSource, /if \(!getEffectiveUserRoles\(refreshedUser\)\.includes\("RENTER"\)\) \{\s*setError\(t\("sessionRefreshFailed"\)\);\s*return;\s*\}/);
  assert.match(activationHookSource, /catch \{\s*setError\(t\("sessionRefreshFailed"\)\);\s*return;\s*\}/);
  assert.ok(
    activationHookSource.indexOf("queryClient.fetchQuery") < activationHookSource.indexOf('setStage("complete")'),
    "Session refresh must complete before setStage('complete')",
  );
  // AuthSessionGuard still enforces RENTER role on /renter without client-side bypass.
  assert.match(authGuardSource, /isAuthorizedForPath\(user, pathname\)/);
});
