import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import {
  ENDED_TENANCY_STATUSES,
  getObligationPolicyTone,
  parseEvidenceUrlLines,
} from "../utils/rental-debt.ts";
import {
  buildLeaseCreatePayload,
  buildLeasePayloadSignature,
  isPropertyEligibleForOnboarding,
  isUnitEligibleForOnboarding,
} from "../utils/tenancy-onboarding-core.ts";
import {
  CANONICAL_18_ARTICLES,
  interpolateArticleText,
} from "../data/agreement-templates.ts";
import {
  buildAgreementVariablesFromContext,
  generateConditionalStandardArticlesFromCatalog,
} from "../utils/agreement-conditional-articles.ts";
import { getAgreementDurationVariables } from "../utils/agreement-workflow.ts";

test("parseEvidenceUrlLines accepts valid HTTPS links and rejects unsafe schemes", () => {
  const ok = parseEvidenceUrlLines(
    "https://cdn.example.com/receipt-1.pdf\n\nhttps://files.example.com/notice.png",
  );
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.urls, [
    "https://cdn.example.com/receipt-1.pdf",
    "https://files.example.com/notice.png",
  ]);

  assert.equal(parseEvidenceUrlLines("http://insecure.example.com/doc.pdf").valid, false);
  assert.equal(parseEvidenceUrlLines("javascript:alert(1)").valid, false);
  assert.equal(parseEvidenceUrlLines("not-a-url").valid, false);
});

test("getObligationPolicyTone distinguishes active, suspended, expired-unresolved, and cleared states", () => {
  assert.equal(getObligationPolicyTone("ACTIVE").tone, "danger");
  assert.equal(getObligationPolicyTone("DISPUTED_SUSPENDED").tone, "warning");
  assert.equal(getObligationPolicyTone("ACTIVE_DISPUTE_EXPIRED").tone, "danger");
  assert.equal(getObligationPolicyTone("SETTLED").tone, "success");
  assert.equal(getObligationPolicyTone("WITHDRAWN").tone, "neutral");
});

test("property and unit onboarding eligibility supports standalone, SIMILAR, and DIFFERENT buildings including private units", () => {
  const base = { id: "p1", name: "Building A", address: "KG 1", city: "Kigali", district: "Gasabo" };

  assert.equal(isPropertyEligibleForOnboarding({ ...base, mode: "STANDALONE", status: "AVAILABLE", isActive: true }), true);
  assert.equal(isPropertyEligibleForOnboarding({ ...base, mode: "STANDALONE", status: "DRAFT", isActive: true }), false);
  assert.equal(isPropertyEligibleForOnboarding({ ...base, mode: "MULTI_UNIT", unitListingMode: "SIMILAR", status: "AVAILABLE", isActive: true }), true);
  assert.equal(isPropertyEligibleForOnboarding({ ...base, mode: "MULTI_UNIT", unitListingMode: "SIMILAR", status: "DRAFT", isActive: true }), false);
  assert.equal(isPropertyEligibleForOnboarding({ ...base, mode: "MULTI_UNIT", unitListingMode: "DIFFERENT", status: "DRAFT", isActive: true }), true);
  assert.equal(isPropertyEligibleForOnboarding({ ...base, mode: "MULTI_UNIT", unitListingMode: "DIFFERENT", status: "AVAILABLE", isActive: false }), false);

  assert.equal(
    isUnitEligibleForOnboarding({ id: "u1", propertyId: "p1", displayName: "A1", bedrooms: 1, bathrooms: 1, monthlyRent: 250000, photos: [], amenities: [], defaultOverrideFields: [], isActive: true, isPublished: false, termsRevision: 1, leases: [], createdAt: "", updatedAt: "" }),
    true,
  );
  assert.equal(
    isUnitEligibleForOnboarding({ id: "u2", propertyId: "p1", displayName: "A2", bedrooms: 1, bathrooms: 1, monthlyRent: 250000, photos: [], amenities: [], defaultOverrideFields: [], isActive: true, isPublished: true, termsRevision: 1, leases: [{ id: "l1", status: "ACTIVE" }], createdAt: "", updatedAt: "" }),
    false,
  );
});

test("buildLeaseCreatePayload supports open-ended tenancies, zero/optional deposit, and deterministic signatures", () => {
  const property = { id: "p1", name: "Kacyiru Apt", address: "KG 12", city: "Kigali", district: "Gasabo", mode: "STANDALONE", status: "AVAILABLE", isActive: true };
  const result = buildLeaseCreatePayload({
    renterId: "r1",
    property,
    unit: null,
    terms: {
      monthlyRent: "300000",
      securityDeposit: "0",
      paymentFrequency: "QUARTERLY",
      paymentDueDay: "5",
      startDate: "2026-06-01",
      durationMonths: "",
      includesWater: true,
      includesElectricity: false,
      notes: "   ",
    },
  });

  assert.equal(result.valid, true);
  assert.equal(result.payload.endDate, null);
  assert.equal(result.payload.securityDeposit, 0);
  assert.equal(result.payload.paymentFrequency, "QUARTERLY");
  assert.equal(result.payload.paymentDueDay, 5);
  assert.equal(result.payload.notes, null);

  const sig1 = buildLeasePayloadSignature(result.payload);
  const sig2 = buildLeasePayloadSignature({ ...result.payload });
  assert.equal(sig1, sig2);
  assert.notEqual(sig1, buildLeasePayloadSignature({ ...result.payload, monthlyRent: 310000 }));
});

test("conditional agreement generation strips raw placeholders and adapts clauses for deposit=0 and open-ended leases in EN and RW", () => {
  const baseAgreement = {
    id: "preview",
    referenceNumber: "PREVIEW",
    landlord: { name: "Jean Bosco", phone: "", nationalId: "", email: "" },
    renter: { name: "Aline Uwase", phone: "+250788111222", nationalId: "", email: "" },
    property: { id: "p1", name: "Kimihurura Villa", unitNumber: "Kimihurura Villa", address: "KG 20, Kigali", district: "Gasabo", propertyType: "APARTMENT" },
    commencementType: "fixed_date",
    status: "Draft",
    version: 1,
    createdAt: "",
    updatedAt: "",
    articles: [],
  };

  for (const language of ["en", "rw"]) {
    const openNoDeposit = {
      ...baseAgreement,
      language,
      tenancyStartDate: "2026-07-01",
      tenancyEndDate: undefined,
      tenancyDurationMonths: undefined,
      financials: { monthlyRentRwf: 400000, paymentDueDay: 1, advanceMonths: 1, totalAdvanceRwf: 400000, securityDepositRwf: 0, totalInitialAmountRwf: 400000, currency: "RWF" },
    };
    const openArticles = generateConditionalStandardArticlesFromCatalog(language, openNoDeposit, CANONICAL_18_ARTICLES);
    const openVars = buildAgreementVariablesFromContext(openNoDeposit, getAgreementDurationVariables(openNoDeposit, language), language);
    assert.ok(openArticles.length > 0);
    assert.equal(openArticles.some((a) => a.standardNumber === 4), false, "Deposit clause must be omitted when deposit is 0");
    for (const art of openArticles) {
      const rendered = interpolateArticleText(art.content, openVars, { stripUnresolved: true });
      assert.equal(/\{\{[A-Z0-9_]+\}\}/.test(rendered), false, `Raw placeholder leaked in ${language} article ${art.number}`);
    }

    const fixedWithDeposit = {
      ...baseAgreement,
      language,
      tenancyStartDate: "2026-07-01",
      tenancyEndDate: "2027-07-01",
      tenancyDurationMonths: 12,
      financials: { monthlyRentRwf: 400000, paymentDueDay: 1, advanceMonths: 1, totalAdvanceRwf: 400000, securityDepositRwf: 400000, totalInitialAmountRwf: 800000, currency: "RWF" },
    };
    const fixedArticles = generateConditionalStandardArticlesFromCatalog(language, fixedWithDeposit, CANONICAL_18_ARTICLES);
    assert.equal(fixedArticles.some((a) => a.standardNumber === 4), true, "Deposit clause must be included when deposit > 0");
  }
});

test("rental-history UI components use renter-history folder, block restricted onboarding, and drop obsolete SettleIssueModal", async () => {
  const paths = [
    "../components/dashboard/landlord/renter-history/RentalHistoryOverview.tsx",
    "../components/dashboard/landlord/renter-history/DisputeDetailsView.tsx",
    "../components/dashboard/renter/rental-history/RenterRentalHistoryView.tsx",
    "../components/dashboard/renter/rental-history/RenterIssueCard.tsx",
    "../components/dashboard/renter/rental-history/DisputeIssueModal.tsx",
  ];
  for (const rel of paths) {
    const src = await readFile(new URL(rel, import.meta.url), "utf8");
    assert.equal(src.includes("useLandlordWorkspace"), false, `${rel} still uses useLandlordWorkspace`);
    assert.equal(src.includes("useRenterWorkspace"), false, `${rel} still uses useRenterWorkspace`);
  }

  // ENDED_TENANCY_STATUSES strictly allows TERMINATED and EXPIRED for new reports
  assert.equal(ENDED_TENANCY_STATUSES.has("TERMINATED"), true);
  assert.equal(ENDED_TENANCY_STATUSES.has("EXPIRED"), true);
  assert.equal(ENDED_TENANCY_STATUSES.has("ACTIVE"), false);
  assert.equal(ENDED_TENANCY_STATUSES.has("GRACE_PERIOD"), false);
  assert.equal(ENDED_TENANCY_STATUSES.has("PENDING"), false);

  // OnboardingObligationStep must not allow proceeding when hasActiveReports is true
  const onboardingStepSrc = await readFile(
    new URL("../components/dashboard/landlord/renters/onboarding/OnboardingObligationStep.tsx", import.meta.url),
    "utf8",
  );
  assert.equal(onboardingStepSrc.includes("proceedAnywayBtn"), false);
  assert.match(onboardingStepSrc, /primaryLabel=\{hasActiveReports \? undefined : t\("continueBtn"\)\}/);
  assert.match(onboardingStepSrc, /onPrimary=\{hasActiveReports \? undefined : onProceed\}/);

  // Obsolete mock SettleIssueModal and blacklist directory must be removed
  await assert.rejects(
    access(new URL("../components/dashboard/renter/rental-history/SettleIssueModal.tsx", import.meta.url)),
  );
  await assert.rejects(
    access(new URL("../components/dashboard/landlord/blacklist/RentalHistoryOverview.tsx", import.meta.url)),
  );
});

test("EN and RW landlord and renter translation namespaces maintain 100% key parity", async () => {
  const collectKeys = (obj, prefix = "") => {
    const out = [];
    for (const [k, v] of Object.entries(obj)) {
      const p = prefix ? `${prefix}.${k}` : k;
      if (v && typeof v === "object" && !Array.isArray(v)) out.push(...collectKeys(v, p));
      else out.push(p);
    }
    return out.sort();
  };

  for (const ns of ["landlord.json", "renter.json"]) {
    const en = JSON.parse(await readFile(new URL(`../messages/en/${ns}`, import.meta.url), "utf8"));
    const rw = JSON.parse(await readFile(new URL(`../messages/rw/${ns}`, import.meta.url), "utf8"));
    assert.deepEqual(collectKeys(en), collectKeys(rw), `Key mismatch in ${ns}`);
  }
});
