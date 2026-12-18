import assert from "node:assert/strict";
import test from "node:test";
import {
  mapLandlordManualRenterResponse,
  mapLandlordRenterInvitationResponse,
  mapRegistrationStartResponse,
  mapRenterInvitationContext,
} from "../mappers/registration.mapper.ts";

const response = (data) => ({ data: { success: true, data } });

test("maps safe invitation context and rejects malformed or mismatched responses", () => {
  const value = response({
    requestId: "req_12345678", status: "PENDING_CONSENT", accountMode: "NEW_ACCOUNT",
    registrationMethod: "MANUAL", landlordName: "A landlord",
    applicant: { name: "A renter", email: "renter@example.com" }, requiresAuthentication: false,
  });
  assert.equal(mapRenterInvitationContext(value.data, "req_12345678")?.applicant.email, "renter@example.com");
  assert.equal(mapRenterInvitationContext(value.data, "req_other123"), null);
  assert.equal(mapRenterInvitationContext(response({ ...value.data.data, status: "CANCELLED" }).data, "req_12345678"), null);
  assert.equal(mapRenterInvitationContext(response({ ...value.data.data, applicant: { name: "", email: "bad" } }).data, "req_12345678"), null);
});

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

test("maps landlord renter invitation CREATED and IDEMPOTENT_REPLAY outcomes strictly", () => {
  assert.deepEqual(
    mapLandlordRenterInvitationResponse(
      response({
        requestId: "req-landlord-1",
        outcome: "CREATED",
        replayed: false,
        emailStatus: "QUEUED",
      }),
    ),
    {
      requestId: "req-landlord-1",
      outcome: "CREATED",
      replayed: false,
      emailStatus: "QUEUED",
    },
  );

  assert.deepEqual(
    mapLandlordRenterInvitationResponse(
      response({
        requestId: "req-landlord-1",
        outcome: "IDEMPOTENT_REPLAY",
        replayed: true,
        emailStatus: "ALREADY_QUEUED",
      }),
    ),
    {
      requestId: "req-landlord-1",
      outcome: "IDEMPOTENT_REPLAY",
      replayed: true,
      emailStatus: "ALREADY_QUEUED",
    },
  );

  assert.equal(
    mapLandlordRenterInvitationResponse(
      response({ requestId: "req-landlord-1", emailStatus: "RESENT" }),
    ),
    null,
  );
  assert.equal(
    mapLandlordRenterInvitationResponse(
      response({ requestId: "", outcome: "CREATED", emailStatus: "QUEUED" }),
    ),
    null,
  );
  assert.equal(
    mapLandlordRenterInvitationResponse({ data: { success: true, message: "Request received" } }),
    null,
  );
});

test("maps landlord manual renter registration CREATED and IDEMPOTENT_REPLAY outcomes strictly", () => {
  assert.deepEqual(
    mapLandlordManualRenterResponse(
      response({
        requestId: "req-manual-1",
        renterId: "renter-1",
        outcome: "CREATED",
        replayed: false,
        associationStatus: "ACTIVE",
        accountStatus: "PENDING_ACTIVATION",
      }),
    ),
    {
      requestId: "req-manual-1",
      renterId: "renter-1",
      outcome: "CREATED",
      replayed: false,
      associationStatus: "ACTIVE",
      accountStatus: "PENDING_ACTIVATION",
    },
  );

  assert.deepEqual(
    mapLandlordManualRenterResponse(
      response({
        requestId: "req-manual-1",
        renterId: "renter-1",
        outcome: "IDEMPOTENT_REPLAY",
        replayed: true,
        associationStatus: "ACTIVE",
        accountStatus: "PENDING_ACTIVATION",
      }),
    ),
    {
      requestId: "req-manual-1",
      renterId: "renter-1",
      outcome: "IDEMPOTENT_REPLAY",
      replayed: true,
      associationStatus: "ACTIVE",
      accountStatus: "PENDING_ACTIVATION",
    },
  );

  assert.equal(
    mapLandlordManualRenterResponse(
      response({ requestId: "req-manual-1", renterId: "", outcome: "CREATED" }),
    ),
    null,
  );
  assert.equal(
    mapLandlordManualRenterResponse(
      response({ requestId: "req-manual-1", renterId: "renter-1", associationStatus: "ENDED" }),
    ),
    null,
  );
  assert.equal(
    mapLandlordManualRenterResponse({ data: { success: true, message: "ok" } }),
    null,
  );
  assert.equal(
    mapLandlordManualRenterResponse(response({
      requestId: "req-manual-pending-new",
      outcome: "CREATED",
      replayed: false,
      associationStatus: "PENDING_CONSENT",
      accountStatus: "PENDING_ACTIVATION",
      emailStatus: "QUEUED",
    }))?.accountStatus,
    "PENDING_ACTIVATION",
  );
});
