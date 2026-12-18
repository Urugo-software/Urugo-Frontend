import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  buildInvitationIdentitySignature,
  isValidRenterActivationPassword,
  isValidRenterInvitationCapability,
  isValidRenterInvitationCode,
  isValidRenterInvitationReference,
  LandlordRenterInvitationError,
  normalizeLandlordRenterInvitationIdentity,
  parseRenterInvitationHash,
  RegistrationCodeRejectedError,
  RegistrationInvitationRejectedError,
  RegistrationResendRejectedError,
  resolveInvitationBannerDisplayState,
  resolveInvitationFeedbackDisplayState,
  validateLandlordRenterInvitationInput,
  validateRenterNationalIdInput,
} from "../utils/renter-invitation.ts";
import { RegistrationCooldownError } from "../utils/renter-invitation.ts";
import { mapLandlordRenterIdLookupResponse } from "../mappers/registration.mapper.ts";

const apiSource = await readFile(new URL("../lib/api/registration.api.ts", import.meta.url), "utf8");
const activationSource = await readFile(new URL("../components/platform/auth/invitation/RenterInvitationActivation.tsx", import.meta.url), "utf8");
const activationHookSource = await readFile(new URL("../hooks/useRenterInvitationActivation.ts", import.meta.url), "utf8");
const confirmFormSource = await readFile(new URL("../components/platform/auth/invitation/RenterEmailLinkConfirmationForm.tsx", import.meta.url), "utf8");
const linkNoticeSource = await readFile(new URL("../components/platform/auth/invitation/InvitationLinkNotice.tsx", import.meta.url), "utf8");
const landlordSource = await readFile(new URL("../components/dashboard/landlord/renters/RenterRegistrationWizard.tsx", import.meta.url), "utf8");
const renterStepSource = await readFile(new URL("../components/dashboard/landlord/renters/onboarding/OnboardingRenterStep.tsx", import.meta.url), "utf8");
const renterRegistrationFormSource = await readFile(new URL("../components/dashboard/landlord/renters/onboarding/RenterRegistrationForm.tsx", import.meta.url), "utf8");
const renterStepHookSource = await readFile(new URL("../hooks/useRenterRegistrationStep.ts", import.meta.url), "utf8");
const addRenterViewSource = await readFile(new URL("../components/dashboard/landlord/renters/AddRenterPageView.tsx", import.meta.url), "utf8");
const invitationFieldsSource = await readFile(new URL("../components/dashboard/landlord/renters/invitation/RenterInvitationFormFields.tsx", import.meta.url), "utf8");
const invitationFeedbackSource = await readFile(new URL("../components/dashboard/landlord/renters/invitation/RenterInvitationFeedback.tsx", import.meta.url), "utf8");
const invitationActionBarSource = await readFile(new URL("../components/dashboard/landlord/renters/invitation/RenterInvitationActionBar.tsx", import.meta.url), "utf8");
const methodSelectorSource = await readFile(new URL("../components/dashboard/landlord/renters/invitation/RenterMethodSelector.tsx", import.meta.url), "utf8");
const invitationHookSource = await readFile(new URL("../hooks/mutate/useRenterInvitation.ts", import.meta.url), "utf8");
const enMessages = JSON.parse(await readFile(new URL("../messages/en/landlord.json", import.meta.url), "utf8"));
const rwMessages = JSON.parse(await readFile(new URL("../messages/rw/landlord.json", import.meta.url), "utf8"));
const enAuthMessages = JSON.parse(await readFile(new URL("../messages/en/auth.json", import.meta.url), "utf8"));
const rwAuthMessages = JSON.parse(await readFile(new URL("../messages/rw/auth.json", import.meta.url), "utf8"));
const registrationServiceSource = await readFile(new URL("../services/registration.service.ts", import.meta.url), "utf8");
const loginHookSource = await readFile(new URL("../hooks/mutate/useLogin.ts", import.meta.url), "utf8");
const authApiSource = await readFile(new URL("../lib/api/auth.api.ts", import.meta.url), "utf8");
const otpInputSource = await readFile(new URL("../components/platform/auth/OtpCodeInput.tsx", import.meta.url), "utf8");

test("renter invitation references and capability match backend formats", () => {
  assert.equal(isValidRenterInvitationReference("ref_123456"), true);
  assert.equal(isValidRenterInvitationReference("short"), false);
  assert.equal(isValidRenterInvitationReference("bad reference"), false);
  assert.equal(isValidRenterInvitationCapability("a".repeat(43)), true);
  assert.equal(isValidRenterInvitationCapability("a".repeat(42)), false);
  assert.equal(isValidRenterInvitationCapability("a".repeat(42) + "+"), false);
});

test("ID-first lookup contract maps only an opaque pending confirmation or a no-match result", () => {
  assert.deepEqual(mapLandlordRenterIdLookupResponse({
    data: { success: true, data: { accountFound: false } },
  }), { accountFound: false });
  assert.deepEqual(mapLandlordRenterIdLookupResponse({
    data: { success: true, data: {
      accountFound: true,
      requestId: "request_12345678",
      outcome: "CREATED",
      replayed: false,
      emailStatus: "QUEUED",
    } },
  }), {
    accountFound: true,
    requestId: "request_12345678",
    outcome: "CREATED",
    replayed: false,
    emailStatus: "QUEUED",
  });
  assert.equal(mapLandlordRenterIdLookupResponse({
    data: { success: true, data: { accountFound: true, email: "private@example.com" } },
  }), null);
});

test("OTP and password validation match the backend activation rules", () => {
  assert.equal(isValidRenterInvitationCode("123456"), true);
  assert.equal(isValidRenterInvitationCode("12345a"), false);
  assert.equal(isValidRenterInvitationCode("12345"), false);
  assert.equal(isValidRenterActivationPassword("UrugoPass1!"), true);
  assert.equal(isValidRenterActivationPassword("urugopass1!"), false);
  assert.equal(isValidRenterActivationPassword("UrugoPass1"), false);
});

test("six OTP inputs can shrink inside narrow verification cards", () => {
  assert.match(otpInputSource, /fieldset className="w-full min-w-0/);
  assert.match(otpInputSource, /grid w-full min-w-0 grid-cols-6 gap-1\.5 sm:gap-2/);
  assert.match(otpInputSource, /h-11 w-full min-w-0[^`]*sm:h-12/);
});

test("registration API calls use the backend routes and secret headers", () => {
  assert.match(apiSource, /\/api\/landlord\/renters/);
  assert.match(apiSource, /\/api\/landlord\/renters\/manual/);
  assert.match(apiSource, /\/api\/landlord\/renters\/identify/);
  assert.match(apiSource, /\/api\/admin\/renters/);
  assert.match(apiSource, /Idempotency-Key/);
  assert.match(apiSource, /participants\/APPLICANT\/verify/);
  assert.match(apiSource, /participants\/APPLICANT\/resend/);
  assert.match(apiSource, /\/api\/auth\/register/);
  assert.match(apiSource, /requests\/\$\{encodeURIComponent\(requestId\)\}\/password/);
  assert.match(apiSource, /participants\/RENTER\/resend/);
  assert.match(apiSource, /requests\/\$\{encodeURIComponent\(requestId\)\}\/confirm/);
  assert.equal((apiSource.match(/x-capability-token/g) ?? []).length, 3);
  assert.match(apiSource, /\{ code, password, confirmation, selectedLandlordPlan \}/);
  assert.doesNotMatch(apiSource.slice(apiSource.indexOf("verifyPublicLandlordRegistrationRequest"), apiSource.indexOf("startAdminRenterInvitationRequest")), /x-capability-token/);
});

test("resend cooldown honors Retry-After and successful resend replaces the old capability", () => {
  const cooldown = new RegistrationCooldownError(45);
  assert.equal(cooldown.retryAfterSeconds, 45);
  assert.match(registrationServiceSource, /response\?\.headers\?\.\[\"retry-after\"\]/);
  assert.match(activationHookSource, /setCapability\(\"\"\)[\s\S]*setStage\(next\)/);
  assert.match(activationHookSource, /clearInvitation\(\"resent\"\)/);
  assert.equal(new RegistrationInvitationRejectedError().name, "RegistrationInvitationRejectedError");
  assert.equal(new RegistrationCodeRejectedError().name, "RegistrationCodeRejectedError");
  assert.equal(new RegistrationResendRejectedError().name, "RegistrationResendRejectedError");
  assert.match(registrationServiceSource, /apiStatus\(error\) === 400\) throw new RegistrationCodeRejectedError\(\)/);
  assert.match(registrationServiceSource, /apiStatus\(error\) === 400\)\s*\{\s*throw new RegistrationResendRejectedError\(\)/);
  assert.match(activationHookSource, /cause instanceof RegistrationInvitationRejectedError/);
});

test("public landlord resend keeps the verification error separate and starts the cooldown after delivery", async () => {
  const landlordCompletionSource = await readFile(
    new URL("../components/platform/auth/sign-up/LandlordRegistrationCompletion.tsx", import.meta.url),
    "utf8",
  );
  assert.match(landlordCompletionSource, /cause instanceof RegistrationResendRejectedError[\s\S]*t\("resendFailed"\)/);
  assert.match(landlordCompletionSource, /emailStatus === "COOLDOWN" \? retryAfterSeconds \|\| 60 : 60/);
});

test("activation keeps the capability in memory, strips URL fragment, and never renders internal references or manual capability inputs", () => {
  assert.match(activationHookSource, /const \[requestId, setRequestId\] = useState\(\"\"\);[\s\S]*const \[capability, setCapability\] = useState\(\"\"\)/);
  assert.match(activationHookSource, /setCapability\(\"\"\)/);
  assert.match(activationHookSource, /parseRenterInvitationHash\(hash\)/);
  assert.match(activationHookSource, /window\.history\.replaceState\(null, "", window\.location\.pathname\)/);
  assert.doesNotMatch(activationHookSource, /localStorage|searchParams|console\.(log|error)|requestIdInput|capabilityInput/);
  assert.doesNotMatch(activationSource, /requestId|capability|InvitationAccessForm|linkLoadedBadge|referenceSummary/);
  assert.doesNotMatch(activationHookSource, /verifyRenterInvitationRequest|participants\/RENTER\/verify|\/renter-password/);
  assert.match(confirmFormSource, /accountMode === \"NEW_ACCOUNT\"/);
  assert.match(confirmFormSource, /type=\"checkbox\"/);
  assert.doesNotMatch(linkNoticeSource, /requestId|capability|<input|<Input/i);
  assert.doesNotMatch(apiSource, /capabilityToken[^\n]*URLSearchParams|\?[^\n]*capabilityToken/);
});

test("renter invitation fragment parser validates link payloads and never reads OTP from the URL", () => {
  const validCap = "c".repeat(43);
  assert.deepEqual(parseRenterInvitationHash(""), { status: "empty" });
  assert.deepEqual(parseRenterInvitationHash("#"), { status: "empty" });
  assert.deepEqual(
    parseRenterInvitationHash(`#requestId=req_12345678&capability=${validCap}&code=123456`),
    { status: "valid", requestId: "req_12345678", capability: validCap },
  );
  assert.deepEqual(parseRenterInvitationHash("#requestId=short&capability=bad"), { status: "invalid" });
  assert.deepEqual(parseRenterInvitationHash(`#requestId=req_12345678`), { status: "invalid" });
  assert.deepEqual(parseRenterInvitationHash(`#capability=${validCap}`), { status: "invalid" });
});

test("renter invitation activation translations have full English and Kinyarwanda parity", () => {
  const flattenKeys = (obj, prefix = "") =>
    Object.entries(obj).flatMap(([key, value]) => {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      return value && typeof value === "object" && !Array.isArray(value)
        ? flattenKeys(value, fullKey)
        : [fullKey];
    });

  const enAct = enAuthMessages.invitationActivation;
  const rwAct = rwAuthMessages.invitationActivation;
  assert.ok(enAct);
  assert.ok(rwAct);
  assert.deepEqual(flattenKeys(enAct).sort(), flattenKeys(rwAct).sort());
  for (const key of flattenKeys(enAct)) {
    const getVal = (root) => key.split(".").reduce((acc, part) => acc[part], root);
    const enVal = String(getVal(enAct));
    const rwVal = String(getVal(rwAct));
    assert.ok(enVal.trim().length > 0, `Empty EN activation translation: ${key}`);
    assert.ok(rwVal.trim().length > 0, `Empty RW activation translation: ${key}`);
    assert.doesNotMatch(enVal, /capability|registration reference|loaded securely|enter the reference/i);
    assert.doesNotMatch(rwVal, /kode y'uburenganzira|inomero y'ubusabe|inomero y'ubutumire/i);
  }
});

test("landlord registration retries use method-scoped idempotency keys for unchanged identity and do not display capability", () => {
  assert.match(renterStepHookSource, /idempotencyKeyRef/);
  assert.match(renterStepHookSource, /`\$\{method\}:\$\{buildInvitationIdentitySignature\(identity\)\}`/);
  assert.match(renterStepHookSource, /crypto\.randomUUID\(\)/);
  assert.match(renterStepHookSource, /inFlightRef/);
  assert.match(renterStepSource, /disabled=\{state\.isSubmitting\}/);
  assert.doesNotMatch(landlordSource, /capabilityToken|capability/);
  assert.doesNotMatch(renterStepSource, /capabilityToken|capability/);
  assert.doesNotMatch(renterStepHookSource, /capabilityToken|capability/);
  assert.doesNotMatch(invitationFeedbackSource, /capabilityToken|capability/);
});

test("landlord renter invitation form validation and normalization match backend identity rules", () => {
  assert.deepEqual(validateRenterNationalIdInput(""), { nationalId: "national_id_required" });
  assert.deepEqual(validateRenterNationalIdInput("123456789012345"), { nationalId: "national_id_invalid" });
  assert.deepEqual(validateRenterNationalIdInput(" 1199 6700 5432 1098 "), {});
  const emptyErrors = validateLandlordRenterInvitationInput({
    name: "   ",
    email: "",
    phoneNumber: "",
    nationalId: "",
  });
  assert.deepEqual(emptyErrors, {
    name: "name_required",
    email: "email_required",
    phoneNumber: "phone_required",
    nationalId: "national_id_required",
  });

  const formatErrors = validateLandlordRenterInvitationInput({
    name: "A",
    email: "not-an-email",
    phoneNumber: "123",
    nationalId: "123456789012345a",
  });
  assert.deepEqual(formatErrors, {
    name: "name_min",
    email: "email_invalid",
    phoneNumber: "phone_invalid",
    nationalId: "national_id_invalid",
  });

  const normalized = normalizeLandlordRenterInvitationIdentity({
    name: "  Divine Uwase ",
    email: " Divine.Uwase@Example.RW ",
    phoneNumber: "+250 788-123 (456)",
    nationalId: " 1199 6700 5432 1098 ",
  });
  assert.deepEqual(normalized, {
    name: "Divine Uwase",
    email: "divine.uwase@example.rw",
    phoneNumber: "+250788123456",
    nationalId: "1199670054321098",
  });
  assert.deepEqual(validateLandlordRenterInvitationInput(normalized), {});
  assert.equal(
    buildInvitationIdentitySignature({
      name: "Divine Uwase",
      email: "DIVINE.UWASE@EXAMPLE.RW",
      phoneNumber: "+250 788 123 456",
      nationalId: "1199670054321098",
    }),
    buildInvitationIdentitySignature(normalized),
  );
});

test("landlord Add Renter flow supports invitation, manual, and real existing-renter onboarding without mock workspace logic", () => {
  // No mock stores or fake units remain
  assert.doesNotMatch(addRenterViewSource, /useLandlordProperties|"use client"/);
  assert.doesNotMatch(
    landlordSource,
    /useLandlordWorkspace|useLandlordProperties|useRenterWizard|useManualRenterRegistration|Step1TenancyConfig|Step3AgreementLanguage|AgreementEditor|Unit A-01/,
  );

  // Method selector preserves invitation, manual, and existing renter options
  assert.match(methodSelectorSource, /"invitation"/);
  assert.match(methodSelectorSource, /"manual"/);
  assert.match(methodSelectorSource, /aria-pressed=\{method === "invitation"\}/);
  assert.match(methodSelectorSource, /aria-pressed=\{method === "manual"\}/);
  assert.match(renterStepSource, /"invitation"/);
  assert.match(renterStepSource, /"manual"/);
  assert.match(renterStepSource, /"existing"/);
  assert.match(renterStepHookSource, /useStartLandlordRenterInvitation/);
  assert.match(renterStepHookSource, /useRegisterLandlordRenterManually/);

  // Manual registration invalidates landlord renter queries so Phase 1 list refreshes with real data
  assert.match(invitationHookSource, /invalidateQueries\(\{\s*queryKey:\s*landlordRenterKeys\.all\s*\}\)/);

  // Loading & disabled states are wired across form fields and submit button
  assert.match(invitationFieldsSource, /disabled=\{disabled\}/);
  assert.match(renterStepHookSource, /identify\.isPending \|\| startInvitation\.isPending \|\| registerManually\.isPending/);
  assert.match(renterStepHookSource, /identifiedNationalId !== nationalId/);
  assert.match(renterStepHookSource, /lookup\.accountFound/);
  assert.match(renterStepSource, /<RenterRegistrationForm state=\{state\}/);
  assert.match(renterRegistrationFormSource, /showRegistrationDetails=\{state\.detailsVisible\}/);
  assert.match(renterStepHookSource, /if \(inFlightRef\.current \|\| isSubmitting \|\| method === "existing"\) return/);

  // Service and feedback distinguish CREATED, IDEMPOTENT_REPLAY, DUPLICATE_REQUEST, IDENTITY_CONFLICT, and transport errors
  const typedError = new LandlordRenterInvitationError("DUPLICATE_REQUEST", "Duplicate", { status: 409 });
  assert.equal(typedError.code, "DUPLICATE_REQUEST");
  assert.equal(typedError.status, 409);
  assert.match(registrationServiceSource, /mapLandlordRenterInvitationResponse/);
  assert.match(registrationServiceSource, /mapLandlordManualRenterResponse/);
  assert.match(registrationServiceSource, /DUPLICATE_REQUEST/);
  assert.match(registrationServiceSource, /IDENTITY_CONFLICT/);
  assert.match(registrationServiceSource, /IDEMPOTENCY_KEY_REUSED/);
  assert.match(registrationServiceSource, /RATE_LIMITED/);
  assert.match(registrationServiceSource, /NETWORK_ERROR/);
  assert.match(invitationFeedbackSource, /resolveInvitationFeedbackDisplayState/);
  assert.match(invitationFeedbackSource, /isLandlordInvitationConflictError/);
  assert.doesNotMatch(invitationFeedbackSource, /referenceLabel|noTenancyNote/);
  assert.match(invitationActionBarSource, /\/landlord\/renters\/\$\{encodeURIComponent\(renterId\)\}/);
});

test("landlord renter invitation translations have full English and Kinyarwanda parity", () => {
  const flattenKeys = (obj, prefix = "") =>
    Object.entries(obj).flatMap(([key, value]) => {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      return value && typeof value === "object" && !Array.isArray(value)
        ? flattenKeys(value, fullKey)
        : [fullKey];
    });

  const enInv = enMessages.renters.invitation;
  const rwInv = rwMessages.renters.invitation;
  assert.ok(enInv);
  assert.ok(rwInv);
  assert.deepEqual(flattenKeys(enInv).sort(), flattenKeys(rwInv).sort());
  for (const key of flattenKeys(enInv)) {
    const getVal = (root) => key.split(".").reduce((acc, part) => acc[part], root);
    assert.ok(String(getVal(enInv)).trim().length > 0, `Empty EN translation: ${key}`);
    assert.ok(String(getVal(rwInv)).trim().length > 0, `Empty RW translation: ${key}`);
  }
});

test("plan selection uses the authenticated backend contract and existing login keeps role dashboard routing", () => {
  assert.match(authApiSource, /patch\(\"\/api\/auth\/landlord\/plan\"/);
  assert.match(loginHookSource, /resolvePostLoginRoute\(user,/);
});

test("invitation status states map accurately without confusing queued, sent, pending, or accepted and never display request UUIDs", async () => {
  const resumeBannerSource = await readFile(
    new URL("../components/dashboard/landlord/renters/onboarding/InvitationResumeBanner.tsx", import.meta.url),
    "utf8",
  );

  assert.doesNotMatch(invitationFeedbackSource, /referenceLabel/);
  assert.doesNotMatch(resumeBannerSource, /referenceLabel/);
  assert.match(renterStepSource, /\{!state\.result && \(\s*<>[\s\S]*methodsGroup/);

  assert.equal(resolveInvitationBannerDisplayState(undefined), "pending");
  assert.equal(
    resolveInvitationBannerDisplayState({ status: "PENDING_CONSENT" }),
    "pending",
  );
  assert.equal(
    resolveInvitationBannerDisplayState({ status: "PENDING_CONSENT", emailDeliveryStatus: "QUEUED" }),
    "queued",
  );
  assert.equal(
    resolveInvitationBannerDisplayState({ status: "PENDING_CONSENT", emailDeliveryStatus: "SENT" }),
    "sent",
  );
  assert.equal(
    resolveInvitationBannerDisplayState({ status: "COMPLETED", renterId: "renter-1" }),
    "accepted",
  );
  assert.equal(
    resolveInvitationBannerDisplayState({ status: "EXPIRED" }),
    "closed",
  );

  assert.equal(
    resolveInvitationFeedbackDisplayState({ method: "invitation", outcome: "CREATED", replayed: false }),
    "invitationQueued",
  );
  assert.equal(
    resolveInvitationFeedbackDisplayState({ method: "invitation", outcome: "IDEMPOTENT_REPLAY", replayed: true }),
    "invitationReplayed",
  );
  assert.equal(
    resolveInvitationFeedbackDisplayState(
      { method: "invitation", outcome: "CREATED", replayed: false },
      { status: "PENDING_CONSENT", emailDeliveryStatus: "QUEUED" },
    ),
    "invitationQueued",
  );
  assert.equal(
    resolveInvitationFeedbackDisplayState(
      { method: "invitation", outcome: "CREATED", replayed: false },
      { status: "PENDING_CONSENT", emailDeliveryStatus: "SENT" },
    ),
    "invitationSent",
  );
  assert.equal(
    resolveInvitationFeedbackDisplayState(
      { method: "invitation", outcome: "CREATED", replayed: false },
      { status: "COMPLETED", renterId: "renter-1" },
    ),
    "invitationAccepted",
  );
  assert.equal(
    resolveInvitationFeedbackDisplayState({ method: "manual", outcome: "CREATED", replayed: false }),
    "manualCreated",
  );
  assert.equal(
    resolveInvitationFeedbackDisplayState({ method: "manual", outcome: "IDEMPOTENT_REPLAY", replayed: true }),
    "manualReplayed",
  );
  assert.equal(
    resolveInvitationFeedbackDisplayState({ method: "existing", outcome: "CREATED", replayed: false }),
    "existingAccountConsentPending",
  );
  assert.equal(
    resolveInvitationFeedbackDisplayState(
      { method: "existing", outcome: "CREATED", replayed: false },
      { status: "COMPLETED", renterId: "renter-1" },
    ),
    "invitationAccepted",
  );

  assert.equal(enMessages.renters.invitation.states.invitationQueued.title, "Invitation Created");
  assert.equal(enMessages.renters.invitation.states.invitationSent.title, "Invitation Sent");
  assert.equal(enMessages.renters.invitation.states.invitationAccepted.title, "Invitation Accepted");
  assert.equal(enMessages.renters.onboarding.invitationResume.states.pending.title, "Invitation Pending");
  assert.deepEqual(
    Object.keys(enMessages.renters.invitation.states).sort(),
    Object.keys(rwMessages.renters.invitation.states).sort(),
  );
  assert.deepEqual(
    Object.keys(enMessages.renters.onboarding.invitationResume.states).sort(),
    Object.keys(rwMessages.renters.onboarding.invitationResume.states).sort(),
  );
});
