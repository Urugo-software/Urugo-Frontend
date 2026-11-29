import assert from "node:assert/strict";
import test from "node:test";
import { mapRegistrationStartResponse } from "../mappers/registration.mapper.ts";

const response = (data) => ({ data: { success: true, data } });

test("maps a new registration response", () => {
  assert.deepEqual(
    mapRegistrationStartResponse(response({ requestId: "request-1", emailStatus: "QUEUED" })),
    { requestId: "request-1", emailStatus: "QUEUED" },
  );
});

test("maps a resumed registration and resend cooldown", () => {
  assert.deepEqual(
    mapRegistrationStartResponse(response({ requestId: "request-1", emailStatus: "RESENT" }), true),
    { requestId: "request-1", emailStatus: "RESENT" },
  );
  assert.deepEqual(
    mapRegistrationStartResponse(response({ requestId: "request-1", emailStatus: "COOLDOWN", retryAfterSeconds: 21.2 }), true),
    { requestId: "request-1", emailStatus: "COOLDOWN", retryAfterSeconds: 22 },
  );
});

test("does not accept resume states for renter invitations or malformed envelopes", () => {
  assert.equal(
    mapRegistrationStartResponse(response({ requestId: "request-1", emailStatus: "RESENT" })),
    null,
  );
  assert.equal(mapRegistrationStartResponse({ success: true }), null);
  assert.deepEqual(
    mapRegistrationStartResponse(response({ requestId: "request-1", emailStatus: "COOLDOWN" }), true),
    { requestId: "request-1", emailStatus: "COOLDOWN" },
  );
});
