import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  normalizePhoneNumber,
  toTelHref,
  toWhatsAppHref,
} from "../utils/phone.ts";

const rootDir = process.cwd();

test("normalizePhoneNumber converts valid local Rwandan numbers to +250 format", () => {
  assert.equal(normalizePhoneNumber("0788 123 456"), "+250788123456");
  assert.equal(normalizePhoneNumber("788123456"), "+250788123456");
  assert.equal(normalizePhoneNumber("250788123456"), "+250788123456");
  assert.equal(normalizePhoneNumber("00250788123456"), "+250788123456");
});

test("normalizePhoneNumber preserves valid international numbers without assuming Rwanda", () => {
  assert.equal(normalizePhoneNumber("+1 (415) 555-0100"), "+14155550100");
  assert.equal(normalizePhoneNumber("+44 7700 900123"), "+447700900123");
  assert.equal(normalizePhoneNumber("+254712345678"), "+254712345678");
  assert.equal(normalizePhoneNumber("00447700900123"), "+447700900123");
});

test("normalizePhoneNumber rejects missing and invalid phone numbers", () => {
  assert.equal(normalizePhoneNumber(null), null);
  assert.equal(normalizePhoneNumber(undefined), null);
  assert.equal(normalizePhoneNumber(""), null);
  assert.equal(normalizePhoneNumber("   "), null);
  assert.equal(normalizePhoneNumber("12345"), null);
  assert.equal(normalizePhoneNumber("call-me-maybe"), null);
  assert.equal(normalizePhoneNumber("+250+788123456"), null);
});

test("toTelHref and toWhatsAppHref return safe links or null for invalid numbers", () => {
  assert.equal(toTelHref("0788123456"), "tel:+250788123456");
  assert.equal(toTelHref("+44 7700 900123"), "tel:+447700900123");
  assert.equal(toTelHref("invalid"), null);

  assert.equal(
    toWhatsAppHref("0788123456", "Hello there"),
    "https://wa.me/250788123456?text=Hello%20there",
  );
  assert.equal(
    toWhatsAppHref("+1 415 555 0100"),
    "https://wa.me/14155550100",
  );
  assert.equal(toWhatsAppHref(null, "Hello"), null);
});

test("LandlordCard and PropertyLeadActions guard links using the shared phone helper", () => {
  const card = readFileSync(
    path.join(rootDir, "components/platform/properties/propertyDescription/LandlordCard.tsx"),
    "utf8",
  );
  assert.match(card, /toTelHref/);
  assert.equal(card.includes("email"), false);

  const actions = readFileSync(
    path.join(rootDir, "components/platform/properties/propertyDescription/PropertyLeadActions.tsx"),
    "utf8",
  );
  assert.match(actions, /toWhatsAppHref/);
});
