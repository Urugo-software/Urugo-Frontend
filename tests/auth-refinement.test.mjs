import test from "node:test";
import assert from "node:assert/strict";
import {
  formatPhotoFileSize,
  getPostLoginRoute,
  isValidEmail,
  isValidNationalId,
  isValidPassword,
  isValidTelephone,
} from "../utils/auth-helpers.ts";
import { toLandlordServiceMode } from "../mappers/landlord-plan.mapper.ts";

test("getPostLoginRoute maps backend account roles to their dashboards", () => {
  assert.equal(getPostLoginRoute("SUPER_ADMIN"), "/admin");
  assert.equal(getPostLoginRoute("super_admin"), "/admin");
  assert.equal(getPostLoginRoute("BUSINESS"), "/admin");
  assert.equal(getPostLoginRoute("DEVELOPER"), "/admin");
  assert.equal(getPostLoginRoute("RENTER"), "/renter");
  assert.equal(getPostLoginRoute("LANDLORD"), "/landlord");
  assert.equal(getPostLoginRoute(undefined), "/landlord");
  assert.equal(getPostLoginRoute(""), "/landlord");
});

test("landlord service mode follows the selected account plan", () => {
  assert.equal(toLandlordServiceMode("LISTING_ONLY"), "listing_only");
  assert.equal(toLandlordServiceMode("MANAGED_PLAN"), "managed");
  assert.equal(toLandlordServiceMode(null), null);
});

test("isValidEmail validates standard email addresses cleanly", () => {
  assert.equal(isValidEmail("landlord@urugo.rw"), true);
  assert.equal(isValidEmail("  user.name+tag@example.co.rw  "), true);
  assert.equal(isValidEmail("not-an-email"), false);
  assert.equal(isValidEmail("missing@domain"), false);
  assert.equal(isValidEmail(""), false);
});

test("isValidTelephone accepts Rwandan and international phone numbers", () => {
  assert.equal(isValidTelephone("+250 788 123 456"), true);
  assert.equal(isValidTelephone("0788123456"), true);
  assert.equal(isValidTelephone("12345"), false);
  assert.equal(isValidTelephone("abc-def-ghij"), false);
  assert.equal(isValidTelephone("abc123456789"), false);
});

test("isValidPassword matches backend password requirements", () => {
  assert.equal(isValidPassword("UrugoPass1!"), true);
  assert.equal(isValidPassword("urugopass1!"), false);
  assert.equal(isValidPassword("UrugoPass!"), false);
  assert.equal(isValidPassword("UrugoPass1"), false);
  assert.equal(isValidPassword("Urugo space1!"), false);
});

test("isValidNationalId accepts exactly 16 numeric digits", () => {
  assert.equal(isValidNationalId("1 1990 8 0012345 0 12"), true);
  assert.equal(isValidNationalId("AB12345678901234"), false);
  assert.equal(isValidNationalId("1234"), false);
  assert.equal(isValidNationalId("123456789012345"), false);
  assert.equal(isValidNationalId("12345678901234567"), false);
  assert.equal(isValidNationalId("12345678901234-6"), false);
  assert.equal(isValidNationalId("   "), false);
});

test("formatPhotoFileSize formats bytes, KB, and MB safely", () => {
  assert.equal(formatPhotoFileSize(512), "512 B");
  assert.equal(formatPhotoFileSize(245760), "240 KB");
  assert.equal(formatPhotoFileSize(2.5 * 1024 * 1024), "2.5 MB");
  assert.equal(formatPhotoFileSize(-10), "0 B");
});
