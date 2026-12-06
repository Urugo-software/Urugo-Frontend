import assert from "node:assert/strict";
import test from "node:test";
import axios from "axios";
import { toUserFacingApiError } from "../lib/api-error.ts";
import { normalizeApiBaseUrl } from "../lib/api-url.ts";

function responseError(status, data, headers = {}, url = "/api/test") {
  const error = new Error(`Request failed with status code ${status}`);
  error.isAxiosError = true;
  error.config = { url };
  error.response = { status, data, headers };
  return error;
}

test("authentication errors are mapped to clear messages instead of raw HTTP errors", () => {
  const error = toUserFacingApiError(
    responseError(401, { message: "Unauthorized" }, {}, "/api/auth/login"),
    undefined,
    "login",
  );
  assert.equal(error.status, 401);
  assert.match(error.message, /email or phone number and password/i);
  assert.doesNotMatch(error.message, /status code|Axios/i);
});

test("Google errors explain that only existing eligible accounts can sign in", () => {
  const error = toUserFacingApiError(
    responseError(401, { message: "Google sign-in could not be completed" }),
    undefined,
    "google",
  );
  assert.match(error.message, /existing|eligible Urugo account/i);
});

test("validation messages are retained while internal server details are hidden", () => {
  const actionable = toUserFacingApiError(responseError(400, { message: "Valid identity fields are required" }));
  assert.equal(actionable.message, "Valid identity fields are required");

  const internal = toUserFacingApiError(responseError(400, { message: "Prisma error: /var/app/secret stack trace" }));
  assert.equal(internal.message, "Please check the information and try again.");
});

test("network, route, and rate-limit errors receive friendly messages and preserve retry timing", () => {
  const network = toUserFacingApiError(new axios.AxiosError("Network Error"));
  assert.match(network.message, /connect to Urugo/i);

  const missingRoute = toUserFacingApiError(responseError(404, { message: "Route not found" }));
  assert.match(missingRoute.message, /service is temporarily unavailable/i);

  const limited = toUserFacingApiError(responseError(429, {}, { "retry-after": "37" }));
  assert.equal(limited.retryAfterSeconds, 37);
  assert.match(limited.message, /too many attempts/i);
});

test("API base URLs do not duplicate the /api prefix already used by request paths", () => {
  assert.equal(normalizeApiBaseUrl("https://api.urugo.dev/api/"), "https://api.urugo.dev");
  assert.equal(normalizeApiBaseUrl("https://api.urugo.dev/"), "https://api.urugo.dev");
  assert.equal(normalizeApiBaseUrl("localhost:4120"), "http://localhost:4120");
  assert.equal(normalizeApiBaseUrl("api.urugo.dev"), "https://api.urugo.dev");
  assert.equal(normalizeApiBaseUrl(undefined), "http://localhost:8080");
});

test("conflict errors preserve safe machine-readable error codes without leaking unsafe values", () => {
  const duplicate = toUserFacingApiError(
    responseError(409, { code: "DUPLICATE_REQUEST", message: "Duplicate active invitation" }),
  );
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.code, "DUPLICATE_REQUEST");

  const conflict = toUserFacingApiError(
    responseError(409, { code: "IDENTITY_CONFLICT", message: "Account already exists" }),
  );
  assert.equal(conflict.code, "IDENTITY_CONFLICT");

  const unsafeCode = toUserFacingApiError(
    responseError(409, { code: "SELECT * FROM users;", message: "Conflict" }),
  );
  assert.equal(unsafeCode.code, undefined);
});
