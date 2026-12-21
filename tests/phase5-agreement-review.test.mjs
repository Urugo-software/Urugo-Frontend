import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  mapPublicReviewDtoToAgreement,
  parseAgreementReviewFragment,
} from "../utils/agreement-review-link.ts";

const rootDir = process.cwd();

test("parseAgreementReviewFragment accepts valid fragment and rejects missing/malformed tokens", () => {
  const validToken = "a".repeat(43);
  const parsed = parseAgreementReviewFragment(
    `#agreementId=agr_123&token=${encodeURIComponent(validToken)}`,
  );
  assert.deepEqual(parsed, { agreementId: "agr_123", token: validToken });

  assert.equal(parseAgreementReviewFragment(""), null);
  assert.equal(parseAgreementReviewFragment("#agreementId=agr_123"), null);
  assert.equal(parseAgreementReviewFragment("#agreementId=agr_123&token=short"), null);
  assert.equal(parseAgreementReviewFragment(`#token=${validToken}`), null);
});

test("mapPublicReviewDtoToAgreement preserves authoritative terms and omits National IDs", () => {
  const dto = {
    referenceNumber: "AGR-20261221-123456",
    language: "en",
    status: "SENT_FOR_REVIEW",
    landlordConfirmed: true,
    landlordConfirmedAt: "2026-12-21T00:00:00.000Z",
    renterLegalName: "Bob Renter",
    landlordName: "Alice Landlord",
    property: {
      title: "Kimihurura Apt",
      address: "KG 1 St",
      city: "Kigali",
      district: "Gasabo",
      propertyType: "APARTMENT",
      unitDisplayName: "Unit 2",
    },
    terms: {
      startDateIso: "2027-01-01T00:00:00.000Z",
      endDateIso: null,
      billingStartDate: "2027-01-01",
      billingEndDate: null,
      monthlyRentRwf: 250000,
      initialPaymentRwf: 250000,
      initialPaymentMonths: 1,
      securityDepositRwf: 250000,
      paymentFrequency: "MONTHLY",
      paymentDueDay: 5,
      allowInstallments: false,
      earlyTerminationRentPolicy: "FULL_FINAL_PERIOD",
      prepaidRentTerminationPolicy: "UNSPECIFIED_REQUIRES_RESOLUTION",
      currency: "RWF",
      includesWater: true,
      includesElectricity: false,
    },
    articles: [
      { id: "a1", number: 1, title: "Terms", content: "Lease terms", isStandard: true, isCustom: false },
    ],
    confirmationMethod: "DEMO_TYPED_CONSENT",
  };

  const mapped = mapPublicReviewDtoToAgreement(dto);
  assert.equal(mapped.landlord.name, "Alice Landlord");
  assert.equal(mapped.renter.name, "Bob Renter");
  assert.equal(mapped.landlord.nationalId, "");
  assert.equal(mapped.renter.nationalId, "");
  assert.equal(mapped.financials.monthlyRentRwf, 250000);
  assert.equal(mapped.status, "Sent");
});

test("Phase 5 Stage 3 API client uses exact Stage 2 endpoints and x-agreement-review-token header", () => {
  const apiSrc = readFileSync(path.join(rootDir, "lib/api/lease-agreements.api.ts"), "utf8");
  assert.match(apiSrc, /\/confirm-and-send/);
  assert.match(apiSrc, /\/resend-invitation/);
  assert.match(apiSrc, /\/api\/agreements\/review\/\$\{encodeURIComponent\(agreementId\)\}/);
  assert.match(apiSrc, /\/respond/);
  assert.match(apiSrc, /"x-agreement-review-token": token/);
});

test("Phase 5 public review clears URL fragment immediately and enforces demo disclaimer", () => {
  const containerSrc = readFileSync(
    path.join(rootDir, "components/platform/agreements/AgreementReviewContainer.tsx"),
    "utf8",
  );
  assert.match(containerSrc, /window\.history\.replaceState\(null, "", window\.location\.pathname\)/);
  assert.match(containerSrc, /credentialsRef/);
  assert.equal(containerSrc.includes("localStorage"), false);
  assert.equal(containerSrc.includes("sessionStorage"), false);

  const enRenter = JSON.parse(readFileSync(path.join(rootDir, "messages/en/renter.json"), "utf8"));
  const enLandlord = JSON.parse(readFileSync(path.join(rootDir, "messages/en/landlord.json"), "utf8"));
  assert.equal(
    enRenter.documents.publicReview.demoDisclaimer,
    "Demonstration only. Not a legally executed agreement.",
  );
  assert.equal(
    enLandlord.agreements.preview.signModal.demoDisclaimer,
    "Demonstration only. Not a legally executed agreement.",
  );
});

test("EN and RW translation keys for renter documents and landlord signModal remain in 100% parity", () => {
  const keys = (obj, prefix = "") =>
    Object.entries(obj).flatMap(([k, v]) => {
      const p = prefix ? `${prefix}.${k}` : k;
      return v && typeof v === "object" && !Array.isArray(v) ? keys(v, p) : [p];
    });
  for (const ns of ["renter", "landlord"]) {
    const en = new Set(keys(JSON.parse(readFileSync(path.join(rootDir, `messages/en/${ns}.json`), "utf8"))));
    const rw = new Set(keys(JSON.parse(readFileSync(path.join(rootDir, `messages/rw/${ns}.json`), "utf8"))));
    const onlyEn = [...en].filter((k) => !rw.has(k));
    const onlyRw = [...rw].filter((k) => !en.has(k));
    assert.deepEqual(onlyEn, [], `${ns} missing in RW: ${onlyEn.join(", ")}`);
    assert.deepEqual(onlyRw, [], `${ns} missing in EN: ${onlyRw.join(", ")}`);
  }
});
