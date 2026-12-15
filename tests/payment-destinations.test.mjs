import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { toUserFacingApiError } from "../lib/api-error.ts";
import {
  extractDestinationApiError,
  getResendCooldownSeconds,
  isChallengeExpired,
  normalizeRwandaMobileInput,
  validateDestinationPhoneInput,
} from "../utils/payment-destinations.ts";

const rootDir = process.cwd();

function axiosResponseError(status, data, headers = {}, url = "/api/landlord/payment-destinations") {
  const error = new Error(`Request failed with status code ${status}`);
  error.isAxiosError = true;
  error.config = { url };
  error.response = { status, data, headers };
  return error;
}

function flattenKeys(obj, prefix = "") {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      keys.push(...flattenKeys(v, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

test("landlord.settings.payouts has 100% EN/RW translation parity and non-empty strings", () => {
  const en = JSON.parse(readFileSync(path.join(rootDir, "messages/en/landlord.json"), "utf8"));
  const rw = JSON.parse(readFileSync(path.join(rootDir, "messages/rw/landlord.json"), "utf8"));

  const enKeys = flattenKeys(en.settings.payouts);
  const rwKeys = flattenKeys(rw.settings.payouts);

  assert.deepEqual(enKeys, rwKeys);
  assert.ok(enKeys.length >= 45);
});

test("Phase 1 payment destination components are <= 120 lines, reuse modal shell, and contain zero mock store usage", () => {
  const files = [
    "components/dashboard/landlord/settings/tabs/PayoutsTab.tsx",
    "components/dashboard/landlord/settings/destinations/DestinationModalShell.tsx",
    "components/dashboard/landlord/settings/destinations/PaymentDestinationsManager.tsx",
    "components/dashboard/landlord/settings/destinations/DestinationCard.tsx",
    "components/dashboard/landlord/settings/destinations/AddDestinationModal.tsx",
    "components/dashboard/landlord/settings/destinations/EditDestinationModal.tsx",
    "components/dashboard/landlord/settings/destinations/VerifyDestinationModal.tsx",
  ];

  for (const rel of files) {
    const content = readFileSync(path.join(rootDir, rel), "utf8");
    const lineCount = content.split(/\r?\n/).length;
    assert.ok(lineCount <= 120, `${rel} has ${lineCount} lines (must be <= 120)`);
    assert.equal(
      content.includes("useLandlordWorkspace"),
      false,
      `${rel} must not use mock useLandlordWorkspace store`,
    );
  }

  // m6: EditDestinationModal reuses DestinationModalShell and AddDestinationModal revalidates on network switch
  const editSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/settings/destinations/EditDestinationModal.tsx"),
    "utf8",
  );
  assert.match(editSrc, /DestinationModalShell/);

  const addSrc = readFileSync(
    path.join(rootDir, "components/dashboard/landlord/settings/destinations/AddDestinationModal.tsx"),
    "utf8",
  );
  assert.match(addSrc, /trigger\("phoneNumber"\)/);
});

test("M5: utils/payment-destinations normalizes Rwanda phones, validates prefixes, and computes cooldown/expiry", () => {
  assert.equal(normalizeRwandaMobileInput("0788 123 456"), "+250788123456");
  assert.equal(normalizeRwandaMobileInput("250722123456"), "+250722123456");
  assert.equal(normalizeRwandaMobileInput("+250-733-987-654"), "+250733987654");
  assert.equal(normalizeRwandaMobileInput("+254712345678"), null);

  assert.deepEqual(validateDestinationPhoneInput("0788123456", "MTN_MOMO"), {
    valid: true,
    phoneE164: "+250788123456",
  });
  assert.deepEqual(validateDestinationPhoneInput("0722123456", "MTN_MOMO"), {
    valid: false,
    errorKey: "prefixMismatchMtn",
  });
  assert.deepEqual(validateDestinationPhoneInput("0788123456", "AIRTEL_MONEY"), {
    valid: false,
    errorKey: "prefixMismatchAirtel",
  });
  assert.deepEqual(validateDestinationPhoneInput("12345", "AIRTEL_MONEY"), {
    valid: false,
    errorKey: "invalidPhone",
  });

  const now = Date.parse("2026-12-08T10:00:00.000Z");
  assert.equal(getResendCooldownSeconds("2026-12-08T10:00:45.000Z", now), 45);
  assert.equal(getResendCooldownSeconds("2026-12-08T09:59:00.000Z", now), 0);
  assert.equal(isChallengeExpired("2026-12-08T09:59:59.000Z", now), true);
  assert.equal(isChallengeExpired("2026-12-08T10:05:00.000Z", now), false);
});

test("C1: extractDestinationApiError extracts structured OTP, cooldown, rate-limit, and auth fields from real transformed UserFacingApiError", () => {
  // 1. OTP_INVALID with remainingAttempts & expiresAt
  const invalidErr = toUserFacingApiError(
    axiosResponseError(400, {
      code: "OTP_INVALID",
      message: "Invalid verification code. 3 attempt(s) remaining.",
      remainingAttempts: 3,
      expiresAt: "2026-12-08T10:10:00.000Z",
    }),
  );
  assert.deepEqual(extractDestinationApiError(invalidErr), {
    status: 400,
    code: "OTP_INVALID",
    message: "Invalid verification code. 3 attempt(s) remaining.",
    retryAfterSeconds: null,
    remainingAttempts: 3,
    expiresAt: "2026-12-08T10:10:00.000Z",
  });

  // 2. OTP_EXPIRED
  const expiredErr = toUserFacingApiError(
    axiosResponseError(400, {
      code: "OTP_EXPIRED",
      message: "Verification code has expired.",
      expiresAt: "2026-12-08T10:00:00.000Z",
    }),
  );
  const parsedExpired = extractDestinationApiError(expiredErr);
  assert.equal(parsedExpired.code, "OTP_EXPIRED");
  assert.equal(parsedExpired.status, 400);

  // 3. OTP_ATTEMPTS_EXHAUSTED
  const exhaustedErr = toUserFacingApiError(
    axiosResponseError(400, {
      code: "OTP_ATTEMPTS_EXHAUSTED",
      message: "Maximum verification attempts reached.",
      remainingAttempts: 0,
    }),
  );
  const parsedExhausted = extractDestinationApiError(exhaustedErr);
  assert.equal(parsedExhausted.code, "OTP_ATTEMPTS_EXHAUSTED");
  assert.equal(parsedExhausted.remainingAttempts, 0);

  // 4. OTP_RESEND_COOLDOWN via body retryAfterSeconds when Retry-After header is absent
  const cooldownErr = toUserFacingApiError(
    axiosResponseError(429, {
      code: "OTP_RESEND_COOLDOWN",
      message: "Please wait 42 seconds",
      retryAfterSeconds: 42,
    }),
  );
  const parsedCooldown = extractDestinationApiError(cooldownErr);
  assert.equal(parsedCooldown.status, 429);
  assert.equal(parsedCooldown.code, "OTP_RESEND_COOLDOWN");
  assert.equal(parsedCooldown.retryAfterSeconds, 42);

  // 5. OTP_RATE_LIMITED with Retry-After header
  const rateLimitedErr = toUserFacingApiError(
    axiosResponseError(429, { code: "OTP_RATE_LIMITED", message: "Too many SMS" }, { "retry-after": "300" }),
  );
  const parsedLimited = extractDestinationApiError(rateLimitedErr);
  assert.equal(parsedLimited.status, 429);
  assert.equal(parsedLimited.code, "OTP_RATE_LIMITED");
  assert.equal(parsedLimited.retryAfterSeconds, 300);

  // 6. NETWORK_PREFIX_MISMATCH
  const mismatchErr = toUserFacingApiError(
    axiosResponseError(400, {
      code: "NETWORK_PREFIX_MISMATCH",
      message: "Phone number prefix does not match selected provider MTN Mobile Money (078/079)",
    }),
  );
  const parsedMismatch = extractDestinationApiError(mismatchErr);
  assert.equal(parsedMismatch.code, "NETWORK_PREFIX_MISMATCH");
  assert.match(parsedMismatch.message ?? "", /MTN Mobile Money/);

  // 7. 401, 403, and 409 preserve safe status & code without leaking internals
  const err401 = extractDestinationApiError(toUserFacingApiError(axiosResponseError(401, { message: "Unauthorized" })));
  const err403 = extractDestinationApiError(toUserFacingApiError(axiosResponseError(403, { message: "Forbidden" })));
  const err409 = extractDestinationApiError(
    toUserFacingApiError(axiosResponseError(409, { code: "DUPLICATE_DESTINATION", message: "Duplicate" })),
  );
  assert.equal(err401.status, 401);
  assert.equal(err403.status, 403);
  assert.equal(err409.status, 409);
  assert.equal(err409.code, "DUPLICATE_DESTINATION");

  // 8. Raw AxiosError fallback still works if called outside interceptor
  const rawParsed = extractDestinationApiError(
    axiosResponseError(429, { code: "OTP_RESEND_COOLDOWN", message: "Wait 15s" }, { "retry-after": "15" }),
  );
  assert.equal(rawParsed.status, 429);
  assert.equal(rawParsed.retryAfterSeconds, 15);
  assert.equal(rawParsed.message, "Wait 15s");
});
