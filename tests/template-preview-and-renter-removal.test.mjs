import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  CANONICAL_18_ARTICLES,
  interpolateArticleText,
} from "../data/agreement-templates.ts";
import {
  buildAgreementVariablesFromContext,
  generateConditionalStandardArticlesFromCatalog,
  validateAgreementForFinalizationFromCatalog,
} from "../utils/agreement-conditional-articles.ts";
import {
  buildTemplatePreviewAgreement,
  buildTemplatePreviewVariables,
  detectTemplateClauseFeatures,
  validateAgreementTemplateFromCatalog,
} from "../utils/agreement-template-preview.ts";
import { getAgreementDurationVariables } from "../utils/agreement-workflow.ts";
import { deriveFallbackRenterRemovalEligibility } from "../utils/renter-tenancy.ts";

function makeBlankTemplateAgreement(articles, language = "en") {
  return {
    id: "tpl-1",
    referenceNumber: "Standard Residential Template",
    landlord: { name: "", phone: "", nationalId: "", email: "" },
    renter: { name: "", phone: "", nationalId: "", email: "" },
    property: {
      id: "",
      name: "",
      unitNumber: "",
      address: "",
      district: "",
      propertyType: "RESIDENTIAL",
    },
    financials: {
      monthlyRentRwf: 0,
      paymentDueDay: 1,
      advanceMonths: 1,
      totalAdvanceRwf: 0,
      securityDepositRwf: 0,
      totalInitialAmountRwf: 0,
      currency: "RWF",
    },
    tenancyStartDate: "",
    commencementType: "fixed_date",
    language,
    status: "Draft",
    version: 1,
    createdAt: "2026-12-07T00:00:00.000Z",
    updatedAt: "2026-12-07T00:00:00.000Z",
    articles,
  };
}

function getRuntimeVars(agreement, lang = "en") {
  return buildAgreementVariablesFromContext(
    agreement,
    { ...getAgreementDurationVariables(agreement, lang) },
    lang,
  );
}

test("template validation accepts reusable dynamic placeholders without real tenancy data, while runtime agreement validation still requires them", () => {
  const articles = generateConditionalStandardArticlesFromCatalog(
    "en",
    {},
    CANONICAL_18_ARTICLES,
  );
  const blankTemplate = makeBlankTemplateAgreement(articles, "en");

  // 1. Template validation succeeds with zero real landlord/renter/property/rent/date values
  const templateResult = validateAgreementTemplateFromCatalog(
    articles,
    CANONICAL_18_ARTICLES,
    "en",
  );
  assert.equal(templateResult.isValid, true);
  assert.deepEqual(templateResult.errors, []);
  assert.deepEqual(templateResult.missingFields, []);
  assert.deepEqual(templateResult.unresolvedPlaceholders, []);

  // 2. Runtime agreement validation on the exact same blank object STILL rejects strictly
  const runtimeVariables = getRuntimeVars(blankTemplate, "en");
  const runtimeResult = validateAgreementForFinalizationFromCatalog(
    blankTemplate,
    runtimeVariables,
    CANONICAL_18_ARTICLES,
    articles,
  );
  assert.equal(runtimeResult.isValid, false);
  assert.ok(runtimeResult.missingFields.includes("Landlord name"));
  assert.ok(runtimeResult.missingFields.includes("Renter name"));
  assert.ok(runtimeResult.missingFields.includes("Property name"));
  assert.ok(runtimeResult.missingFields.includes("Monthly rent amount"));
  assert.ok(runtimeResult.missingFields.includes("Commencement date"));
  assert.ok(runtimeResult.unresolvedPlaceholders.length > 0);
});

test("template validation still rejects structurally invalid templates (empty articles, blank title/content)", () => {
  assert.equal(
    validateAgreementTemplateFromCatalog([], CANONICAL_18_ARTICLES, "en").isValid,
    false,
  );
  assert.equal(
    validateAgreementTemplateFromCatalog(
      [{ id: "a1", number: 1, title: "   ", content: "Valid clause", isStandard: false }],
      CANONICAL_18_ARTICLES,
      "en",
    ).isValid,
    false,
  );
  assert.equal(
    validateAgreementTemplateFromCatalog(
      [{ id: "a1", number: 1, title: "Title", content: "   ", isStandard: false }],
      CANONICAL_18_ARTICLES,
      "en",
    ).isValid,
    false,
  );
});

test("template preview renders readable localized labels in EN and RW without exposing raw technical placeholders or mutating template data", () => {
  for (const lang of ["en", "rw"]) {
    const articles = [
      ...generateConditionalStandardArticlesFromCatalog(lang, {}, CANONICAL_18_ARTICLES),
      {
        id: "art-custom",
        number: 99,
        title: "Custom Rule {{CUSTOM_CLAUSE_NAME}}",
        content: "Premises at {{PROPERTY_ADDRESS}} unit {{UNIT_NUMBER}} for {{MONTHLY_RENT}} RWF.",
        isStandard: false,
        isCustom: true,
      },
    ];
    const blankTemplate = makeBlankTemplateAgreement(articles, lang);
    const previewAgreement = buildTemplatePreviewAgreement(blankTemplate, lang);
    const previewVars = buildTemplatePreviewVariables(articles, lang);

    // Original blank template is never mutated with fake data
    assert.equal(blankTemplate.landlord.name, "");
    assert.equal(blankTemplate.property.address, "");
    assert.ok(previewAgreement.landlord.name.startsWith("["));
    assert.ok(previewAgreement.property.address.startsWith("["));

    // Every rendered article has ZERO raw {{...}} tokens
    for (const article of articles) {
      const renderedTitle = interpolateArticleText(article.title, previewVars, {
        stripUnresolved: true,
      });
      const renderedContent = interpolateArticleText(article.content, previewVars, {
        stripUnresolved: true,
      });
      assert.doesNotMatch(renderedTitle, /\{\{[A-Z0-9_]+\}\}/);
      assert.doesNotMatch(renderedContent, /\{\{[A-Z0-9_]+\}\}/);
    }
  }
});

test("conditional deposit clause stays excluded when unconfigured in default template and resolves cleanly when configured on actual agreement", () => {
  const defaultTemplateArticles = generateConditionalStandardArticlesFromCatalog(
    "en",
    {},
    CANONICAL_18_ARTICLES,
  );
  const featuresWithoutDeposit = detectTemplateClauseFeatures(defaultTemplateArticles);
  assert.equal(featuresWithoutDeposit.hasSecurityDepositClause, false);

  const actualAgreement = {
    ...makeBlankTemplateAgreement(defaultTemplateArticles, "en"),
    landlord: { name: "Alice Landlord", phone: "+250788000001", nationalId: "1199080012345678", email: "alice@urugo.rw" },
    renter: { name: "Bob Renter", phone: "+250788000002", nationalId: "1199180012345678", email: "bob@urugo.rw" },
    property: {
      id: "prop-1",
      name: "Kigali Heights",
      unitNumber: "A-12",
      address: "KG 15 Ave, Kigali",
      district: "GASABO",
      propertyType: "APARTMENT",
    },
    financials: {
      monthlyRentRwf: 350000,
      paymentDueDay: 5,
      advanceMonths: 1,
      totalAdvanceRwf: 350000,
      securityDepositRwf: 0,
      totalInitialAmountRwf: 350000,
      currency: "RWF",
    },
    tenancyStartDate: "2026-12-15",
  };

  const actualVars = getRuntimeVars(actualAgreement, "en");
  const validation = validateAgreementForFinalizationFromCatalog(
    actualAgreement,
    actualVars,
    CANONICAL_18_ARTICLES,
    defaultTemplateArticles,
  );
  assert.equal(validation.isValid, true);
  assert.deepEqual(validation.errors, []);

  for (const article of defaultTemplateArticles) {
    const renderedTitle = interpolateArticleText(article.title, actualVars, {
      stripUnresolved: true,
    });
    const renderedContent = interpolateArticleText(article.content, actualVars, {
      stripUnresolved: true,
    });
    assert.doesNotMatch(renderedTitle, /\{\{[A-Z0-9_]+\}\}/);
    assert.doesNotMatch(renderedContent, /\{\{[A-Z0-9_]+\}\}/);
  }
});

test("renter removal fallback eligibility matches historical protection and invitation cancellation rules", () => {
  assert.deepEqual(
    deriveFallbackRenterRemovalEligibility({
      emailVerified: true,
      associationStatus: "ACTIVE",
      leases: [],
    }),
    { canRemove: true, canCancelRegistration: false, blockReason: null },
  );

  assert.deepEqual(
    deriveFallbackRenterRemovalEligibility({
      emailVerified: false,
      associationStatus: "ACTIVE",
      leases: [],
    }),
    { canRemove: false, canCancelRegistration: true, blockReason: "UNACTIVATED_INVITATION" },
  );

  assert.deepEqual(
    deriveFallbackRenterRemovalEligibility({
      emailVerified: true,
      registrationStatus: "PENDING_PASSWORD_SETUP",
      associationStatus: "ACTIVE",
      leases: [],
    }),
    { canRemove: false, canCancelRegistration: true, blockReason: "INCOMPLETE_REGISTRATION" },
  );

  assert.deepEqual(
    deriveFallbackRenterRemovalEligibility({
      emailVerified: true,
      registrationStatus: "PENDING_INVITATION",
      associationStatus: "ACTIVE",
      leases: [],
    }),
    { canRemove: false, canCancelRegistration: true, blockReason: "HAS_PENDING_ONBOARDING" },
  );

  assert.deepEqual(
    deriveFallbackRenterRemovalEligibility({
      emailVerified: true,
      registrationStatus: "CANCELLED",
      associationStatus: "ENDED",
      leases: [],
    }),
    { canRemove: false, canCancelRegistration: false, blockReason: "NO_ACTIVE_ASSOCIATION" },
  );

  assert.equal(
    deriveFallbackRenterRemovalEligibility({
      emailVerified: true,
      associationStatus: "ACTIVE",
      leases: [
        {
          id: "l-hist",
          propertyId: "p1",
          propertyTitle: "House",
          unitId: null,
          unitName: null,
          startDate: "2025-01-01",
          endDate: "2025-12-31",
          monthlyRent: 200000,
          securityDeposit: 0,
          status: "TERMINATED",
          contractUrl: null,
          agreementId: null,
        },
      ],
    }).blockReason,
    "HAS_HISTORICAL_LEASE",
  );
});

test("onboarding agreement editor gates Next Step and Send for Review behind runtime validation", async () => {
  const editorSource = await readFile(
    new URL("../components/dashboard/landlord/agreements/editor/AgreementEditor.tsx", import.meta.url),
    "utf8",
  );
  assert.match(editorSource, /const handleProceedOnboarding = useCallback/);
  assert.match(editorSource, /if \(!validation\.isValid\)/);
  assert.match(editorSource, /onNextStep=\{onNextStep \? \(\) => handleProceedOnboarding\(onNextStep\) : undefined\}/);
});

test("EN and RW landlord removal and registration status translation keys remain in complete parity", async () => {
  const en = JSON.parse(
    await readFile(new URL("../messages/en/landlord.json", import.meta.url), "utf8"),
  );
  const rw = JSON.parse(
    await readFile(new URL("../messages/rw/landlord.json", import.meta.url), "utf8"),
  );

  assert.deepEqual(
    Object.keys(en.renters.removal).sort(),
    Object.keys(rw.renters.removal).sort(),
  );
  assert.deepEqual(
    Object.keys(en.renters.removal.blockedReasons).sort(),
    Object.keys(rw.renters.removal.blockedReasons).sort(),
  );
  assert.deepEqual(
    Object.keys(en.renters.list.registrationStatus).sort(),
    Object.keys(rw.renters.list.registrationStatus).sort(),
  );
});
