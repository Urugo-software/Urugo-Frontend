import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  CANONICAL_18_ARTICLES,
  interpolateArticleText,
} from "../data/agreement-templates.ts";
import {
  createAgreementVersionDraft,
  deleteArticle,
  getAgreementDurationVariables,
  insertArticleAt,
  isAgreementEditable,
  isOpenEndedAgreement,
  moveArticleDown,
  moveArticleToIndex,
  moveArticleUp,
  parseOptionalDurationMonths,
  renumberArticles,
  selectVisibleArticleByNumber,
  summarizeArticleChanges,
  updateArticle,
} from "../utils/agreement-workflow.ts";
import {
  buildAgreementVariablesFromContext,
  detectRemovedPlaceholders,
  extractPlaceholders,
  findUnresolvedPlaceholders,
  generateConditionalStandardArticlesFromCatalog,
  getArticlePlaceholders,
  getDeletedStandardArticlesFromCatalog,
  getPlaceholderDisplayLabel,
  resolveAgreementArticlesFromCatalog,
  translateArticlesForDisplayFromCatalog,
  validateAgreementForFinalizationFromCatalog,
} from "../utils/agreement-conditional-articles.ts";

const generateConditionalStandardArticles = (lang, ctx) =>
  generateConditionalStandardArticlesFromCatalog(lang, ctx, CANONICAL_18_ARTICLES);
const resolveAgreementArticles = (ctx, articles) =>
  resolveAgreementArticlesFromCatalog(ctx, CANONICAL_18_ARTICLES, articles);
const getDeletedStandardArticles = (articles, ctx) =>
  getDeletedStandardArticlesFromCatalog(articles, CANONICAL_18_ARTICLES, ctx);
const translateArticlesForDisplay = (articles, displayLang, sourceLang) =>
  translateArticlesForDisplayFromCatalog(
    articles,
    displayLang,
    sourceLang,
    CANONICAL_18_ARTICLES,
  );
const getAgreementVariables = (agreement, lang = agreement.language) =>
  buildAgreementVariablesFromContext(
    agreement,
    getAgreementDurationVariables(agreement, lang),
    lang,
  );
const renderInterpolatedArticle = (article, variables) => ({
  title: interpolateArticleText(article.title, variables, {
    stripUnresolved: true,
  }),
  content: interpolateArticleText(article.content, variables, {
    stripUnresolved: true,
  }),
});
const validateAgreementForFinalization = (agreement, vars, articles) =>
  validateAgreementForFinalizationFromCatalog(
    agreement,
    vars,
    CANONICAL_18_ARTICLES,
    articles,
  );

const createModalSource = await readFile(
  new URL(
    "../components/dashboard/landlord/agreements/CreateAgreementModal.tsx",
    import.meta.url,
  ),
  "utf8",
);
const editorSource = await readFile(
  new URL(
    "../components/dashboard/landlord/agreements/editor/AgreementEditor.tsx",
    import.meta.url,
  ),
  "utf8",
);
const editorPreviewPaneSource = await readFile(
  new URL(
    "../components/dashboard/landlord/agreements/editor/EditorPreviewPane.tsx",
    import.meta.url,
  ),
  "utf8",
);
const editorHookSource = await readFile(
  new URL("../hooks/useAgreementEditor.ts", import.meta.url),
  "utf8",
);
const articleCardSource = await readFile(
  new URL(
    "../components/dashboard/landlord/agreements/editor/ArticleEditorCard.tsx",
    import.meta.url,
  ),
  "utf8",
);
const editViewSource = await readFile(
  new URL(
    "../components/dashboard/landlord/agreements/AgreementEditView.tsx",
    import.meta.url,
  ),
  "utf8",
);
const sidebarStatusCardSource = await readFile(
  new URL(
    "../components/dashboard/landlord/agreements/preview/sidebar/SidebarStatusCard.tsx",
    import.meta.url,
  ),
  "utf8",
);
const editArticlePickerSource = await readFile(
  new URL(
    "../components/dashboard/landlord/agreements/preview/sidebar/EditArticlePicker.tsx",
    import.meta.url,
  ),
  "utf8",
);
const documentArticleItemSource = await readFile(
  new URL(
    "../components/dashboard/landlord/agreements/preview/document/DocumentArticleItem.tsx",
    import.meta.url,
  ),
  "utf8",
);
const inlineEditorSource = await readFile(
  new URL(
    "../components/dashboard/landlord/agreements/preview/document/InlineDocumentArticleEditor.tsx",
    import.meta.url,
  ),
  "utf8",
);
const previewHookSource = await readFile(
  new URL("../hooks/useAgreementPreview.ts", import.meta.url),
  "utf8",
);
const inlineEditorHookSource = await readFile(
  new URL("../hooks/useInlineArticleEditor.ts", import.meta.url),
  "utf8",
);
const placeholderWarningModalSource = await readFile(
  new URL(
    "../components/dashboard/landlord/agreements/editor/PlaceholderWarningModal.tsx",
    import.meta.url,
  ),
  "utf8",
);
const previewContainerSource = await readFile(
  new URL(
    "../components/dashboard/landlord/agreements/preview/AgreementPreviewContainer.tsx",
    import.meta.url,
  ),
  "utf8",
);
const documentViewSource = await readFile(
  new URL(
    "../components/dashboard/landlord/agreements/preview/AgreementDocumentView.tsx",
    import.meta.url,
  ),
  "utf8",
);

function makeArticle(id, number, overrides = {}) {
  return {
    id,
    number,
    title: `Article ${number}`,
    content: `Content ${number}`,
    isStandard: false,
    ...overrides,
  };
}

function makeAgreement(overrides = {}) {
  return {
    id: "agr-source",
    referenceNumber: "URG-2026-0042",
    version: 3,
    status: "Signed",
    tenancyStartDate: "2026-01-01",
    tenancyEndDate: "2026-12-31",
    tenancyDurationMonths: 12,
    renterSignature: { signedBy: "Renter" },
    landlordSignature: { signedBy: "Landlord" },
    changeRequests: [{ id: "cr-1", status: "Pending" }],
    ...overrides,
  };
}

test("optional duration parses blank values as open-ended and preserves fixed terms", () => {
  assert.equal(parseOptionalDurationMonths(""), undefined);
  assert.equal(parseOptionalDurationMonths("   "), undefined);
  assert.equal(parseOptionalDurationMonths(null), undefined);
  assert.equal(parseOptionalDurationMonths(undefined), undefined);
  assert.equal(parseOptionalDurationMonths("12"), 12);
  assert.equal(parseOptionalDurationMonths(6), 6);
  assert.equal(parseOptionalDurationMonths("not-a-number"), undefined);
  assert.equal(parseOptionalDurationMonths("Infinity"), undefined);

  assert.equal(isOpenEndedAgreement({ tenancyDurationMonths: undefined }), true);
  assert.equal(isOpenEndedAgreement({ tenancyDurationMonths: 12 }), false);
});

test("fixed-term duration variables render the existing contract wording", () => {
  const en = getAgreementDurationVariables({ tenancyDurationMonths: 12 }, "en");
  assert.equal(en.DURATION_MONTHS, 12);
  assert.equal(
    en.DURATION_TERM,
    "for an initial agreed period of 12 months",
  );
  assert.match(en.DURATION_RENEWAL_CLAUSE, /Upon expiration of the initial term/);

  const rw = getAgreementDurationVariables({ tenancyDurationMonths: 6 }, "rw");
  assert.equal(rw.DURATION_MONTHS, 6);
  assert.match(rw.DURATION_TERM, /amezi 6/);
  assert.match(rw.DURATION_RENEWAL_CLAUSE, /Iyo icyo gihe kirangiye/);

  const oneMonth = getAgreementDurationVariables(
    { tenancyDurationMonths: 1 },
    "en",
  );
  assert.match(oneMonth.DURATION_TERM, /1 month$/);

  assert.equal(
    interpolateArticleText("period of {{DURATION_MONTHS}} months.", en),
    "period of 12 months.",
  );
});

test("open-ended duration variables never invent a duration or expiry date", () => {
  const en = getAgreementDurationVariables(
    { tenancyDurationMonths: undefined },
    "en",
  );
  assert.equal(en.DURATION_MONTHS, "");
  assert.match(en.DURATION_TERM, /open-ended basis with no fixed expiry date/);
  assert.doesNotMatch(en.DURATION_TERM, /\b12\b/);
  assert.match(en.DURATION_RENEWAL_CLAUSE, /remain in force until terminated/);

  const rw = getAgreementDurationVariables(
    { tenancyDurationMonths: undefined },
    "rw",
  );
  assert.equal(rw.DURATION_MONTHS, "");
  assert.match(rw.DURATION_TERM, /igihe kitazwi/);
  assert.match(rw.DURATION_RENEWAL_CLAUSE, /Azakomeza kugira agaciro/);
});

test("canonical Article 2 renders from the current agreement duration", () => {
  const article = CANONICAL_18_ARTICLES.find(
    (item) => item.standardNumber === 2,
  );
  assert.ok(article);

  const fixedVariables = {
    COMMENCEMENT_DATE: "01 Jan 2026",
    ...getAgreementDurationVariables({ tenancyDurationMonths: 12 }, "en"),
  };
  const fixedPreview = interpolateArticleText(
    article.contentEn,
    fixedVariables,
  );
  assert.match(
    fixedPreview,
    /This tenancy commences on 01 Jan 2026 for an initial agreed period of 12 months\./,
  );
  assert.match(fixedPreview, /Upon expiration of the initial term/);
  assert.doesNotMatch(fixedPreview, /\{\{.*\}\}/);

  const openVariables = {
    COMMENCEMENT_DATE: "01 Jan 2026",
    ...getAgreementDurationVariables({ tenancyDurationMonths: undefined }, "en"),
  };
  const openPreview = interpolateArticleText(article.contentEn, openVariables);
  assert.match(
    openPreview,
    /This tenancy commences on 01 Jan 2026 and continues on an open-ended basis with no fixed expiry date\./,
  );
  assert.doesNotMatch(openPreview, /Upon expiration/);
  assert.doesNotMatch(openPreview, /\b12\b/);
  assert.doesNotMatch(openPreview, /\{\{.*\}\}/);

  const rwVariables = {
    COMMENCEMENT_DATE: "01 Mutarama 2026",
    ...getAgreementDurationVariables({ tenancyDurationMonths: undefined }, "rw"),
  };
  const rwPreview = interpolateArticleText(article.contentRw, rwVariables);
  assert.match(rwPreview, /01 Mutarama 2026 akazakomeza igihe kitazwi/);
  assert.doesNotMatch(rwPreview, /\{\{.*\}\}/);
});

test("drag-and-drop reordering renumbers articles without mutating the source", () => {
  const articles = [
    makeArticle("a", 1),
    makeArticle("b", 2),
    makeArticle("c", 3),
    makeArticle("d", 4),
  ];

  const reordered = moveArticleToIndex(articles, 0, 2);
  assert.deepEqual(
    reordered.map((article) => article.id),
    ["b", "c", "a", "d"],
  );
  assert.deepEqual(
    reordered.map((article) => article.number),
    [1, 2, 3, 4],
  );
  assert.deepEqual(
    articles.map((article) => article.id),
    ["a", "b", "c", "d"],
  );
  assert.deepEqual(
    articles.map((article) => article.number),
    [1, 2, 3, 4],
  );

  const movedUp = moveArticleToIndex(articles, 3, 0);
  assert.deepEqual(
    movedUp.map((article) => article.id),
    ["d", "a", "b", "c"],
  );
  assert.equal(moveArticleToIndex(articles, 1, 1), articles);
  assert.equal(moveArticleToIndex(articles, -1, 2), articles);
  assert.equal(moveArticleToIndex(articles, 1, 9), articles);
});

test("article create, edit, delete, and keyboard reorder keep numbering consistent", () => {
  const articles = [
    makeArticle("a", 1),
    makeArticle("b", 2),
    makeArticle("c", 3),
  ];

  const edited = updateArticle(articles, "b", { title: "Edited title" });
  assert.equal(edited.find((article) => article.id === "b")?.title, "Edited title");
  assert.equal(articles.find((article) => article.id === "b")?.title, "Article 2");

  const added = insertArticleAt(edited, makeArticle("new", 99), 1);
  assert.deepEqual(
    added.map((article) => article.id),
    ["a", "new", "b", "c"],
  );
  assert.deepEqual(
    added.map((article) => article.number),
    [1, 2, 3, 4],
  );

  const appended = insertArticleAt(articles, makeArticle("last", 99));
  assert.deepEqual(
    appended.map((article) => article.id),
    ["a", "b", "c", "last"],
  );

  const removed = deleteArticle(added, "a");
  assert.deepEqual(
    removed.map((article) => article.id),
    ["new", "b", "c"],
  );
  assert.deepEqual(
    removed.map((article) => article.number),
    [1, 2, 3],
  );

  const movedUp = moveArticleUp(removed, 2);
  assert.deepEqual(
    movedUp.map((article) => article.id),
    ["new", "c", "b"],
  );
  assert.deepEqual(
    movedUp.map((article) => article.number),
    [1, 2, 3],
  );

  const movedDown = moveArticleDown(movedUp, 0);
  assert.deepEqual(
    movedDown.map((article) => article.id),
    ["c", "new", "b"],
  );

  assert.equal(moveArticleUp(articles, 0), articles);
  assert.equal(moveArticleDown(articles, articles.length - 1), articles);
  assert.equal(moveArticleUp(articles, -1), articles);
  assert.equal(moveArticleDown(articles, 5), articles);
});

test("article change review detects additions, removals, edits, and reordering", () => {
  const original = [
    makeArticle("std-1", 1, { standardNumber: 1, isStandard: true }),
    makeArticle("std-2", 2, { standardNumber: 2, isStandard: true }),
    makeArticle("custom-old", 3, { isCustom: true }),
  ];
  const current = [
    makeArticle("std-2", 1, {
      standardNumber: 2,
      isStandard: true,
      title: "Edited title",
    }),
    makeArticle("std-1", 2, {
      standardNumber: 1,
      isStandard: true,
      title: "Article 1",
      content: "Content 1",
    }),
    makeArticle("custom-new", 3, { isCustom: true }),
  ];

  const summary = summarizeArticleChanges(original, current);
  assert.deepEqual(
    summary.added.map((article) => article.id),
    ["custom-new"],
  );
  assert.deepEqual(
    summary.removed.map((article) => article.id),
    ["custom-old"],
  );
  assert.deepEqual(
    summary.edited.map((article) => article.id),
    ["std-2"],
  );
  assert.equal(summary.reordered, true);
  assert.equal(summary.hasChanges, true);

  const unchanged = summarizeArticleChanges(original, original);
  assert.equal(unchanged.hasChanges, false);
  assert.deepEqual(unchanged.added, []);
  assert.deepEqual(unchanged.removed, []);
  assert.deepEqual(unchanged.edited, []);
  assert.equal(unchanged.reordered, false);

  const renumbered = renumberArticles([
    makeArticle("a", 8),
    makeArticle("b", 8),
  ]);
  assert.deepEqual(
    renumbered.map((article) => article.number),
    [1, 2],
  );
});

test("creation form keeps duration optional and never invents an end date", () => {
  assert.match(createModalSource, /durationMonths\?: number/);
  assert.match(createModalSource, /setValueAs: parseOptionalDurationMonths/);
  assert.doesNotMatch(
    createModalSource,
    /register\("durationMonths", \{[^}]*required/,
  );
  assert.match(
    createModalSource,
    /durationMonths !== undefined[\s\S]{0,120}tenancyDurationMonths: durationMonths/,
  );
  assert.doesNotMatch(createModalSource, /tenancyEndDate/);
  assert.match(createModalSource, /durationOptionalHint/);
});

test("editor preview uses live articles and save/send require review", () => {
  assert.match(
    editorSource,
    /previewWorkingAgreement[\s\S]{0,80}articles,[\s\S]{0,40}language,/,
  );
  assert.match(
    editorSource,
    /<EditorPreviewPane[\s\S]{0,80}agreement=\{previewWorkingAgreement\}/,
  );
  assert.match(
    editorPreviewPaneSource,
    /<AgreementDocumentView[\s\S]{0,80}agreement=\{agreement\}/,
  );
  assert.match(editorSource, /<AgreementChangeReviewModal/);
  assert.match(editorSource, /onConfirm=\{handleConfirmReview\}/);
  assert.match(editorHookSource, /setReviewAction\("save"\)/);
  assert.match(editorHookSource, /setReviewAction\("send"\)/);
  assert.match(
    editorHookSource,
    /handleConfirmReview[\s\S]{0,220}commitSaveDraft\(\)[\s\S]{0,120}commitSendToRenter\(\)/,
  );
  assert.equal(
    (editorHookSource.match(/isAgreementEditable\(agreement\.status\)/g) ?? [])
      .length,
    2,
  );
});

test("article cards keep add, edit, delete, restore, and reorder paths wired", () => {
  assert.match(articleCardSource, /draggable/);
  assert.match(articleCardSource, /onDragStart=/);
  assert.match(articleCardSource, /onDrop=/);
  assert.match(articleCardSource, /GripVertical/);
  assert.match(articleCardSource, /onMoveUp/);
  assert.match(articleCardSource, /onMoveDown/);
  assert.match(articleCardSource, /onUpdate/);
  assert.match(articleCardSource, /onDelete/);
  assert.match(editorSource, /keyboardReorderHint/);
  assert.match(editorSource, /draggedArticleIndex=\{draggedArticleIndex\}/);
  assert.match(editorSource, /onAdd=\{handleAddCustomArticle\}/);
  assert.match(editorSource, /onDelete=\{handleDeleteArticle\}/);
  assert.match(editorSource, /onRestore=\{handleRestoreStandardArticle\}/);
  assert.match(editorSource, /onRestoreAll=\{handleRestoreAll\}/);
  assert.match(
    editViewSource,
    /if \(!isAgreementEditable\(agreement\.status\)\)/,
  );
});

test("signed versions are immutable and post-signing changes create a new draft version", () => {
  const signed = makeAgreement();
  const nextVersion = createAgreementVersionDraft(
    signed,
    "agr-next",
    "2026-12-06T00:00:00.000Z",
  );

  assert.equal(nextVersion.id, "agr-next");
  assert.equal(nextVersion.referenceNumber, "URG-2026-0042-R4");
  assert.equal(nextVersion.version, 4);
  assert.equal(nextVersion.status, "Draft");
  assert.equal(nextVersion.supersedes, "agr-source");
  assert.equal(nextVersion.renterSignature, undefined);
  assert.equal(nextVersion.landlordSignature, undefined);
  assert.deepEqual(nextVersion.changeRequests, []);
  assert.equal(nextVersion.tenancyStartDate, "2026-12-31");

  assert.equal(signed.version, 3);
  assert.equal(signed.status, "Signed");
  assert.ok(signed.renterSignature);
  assert.ok(signed.landlordSignature);

  const openEnded = createAgreementVersionDraft(
    makeAgreement({ tenancyEndDate: undefined, tenancyDurationMonths: undefined }),
    "agr-open",
    "2026-12-06T00:00:00.000Z",
  );
  assert.equal(openEnded.tenancyStartDate, "2026-12-06");
  assert.equal(openEnded.tenancyDurationMonths, undefined);

  for (const status of ["Draft", "Ready for Review", "Changes Requested"]) {
    assert.equal(isAgreementEditable(status), true);
  }
  for (const status of [
    "Signed",
    "Awaiting Renter Signature",
    "Awaiting Landlord Signature",
    "Sent",
    "Superseded",
    "Cancelled",
  ]) {
    assert.equal(isAgreementEditable(status), false);
  }
});

function makeFullAgreement(overrides = {}) {
  const base = {
    id: "agr-test-1",
    referenceNumber: "URG-2026-9001",
    landlord: {
      name: "Paul Kagabo",
      phone: "+250 788 111 222",
      nationalId: "1198580012345678",
      email: "paul@urugo.rw",
      address: "KG 123 St, Kigali",
    },
    renter: {
      name: "Divine Uwase",
      phone: "+250 789 112 233",
      nationalId: "1199670054321098",
      email: "divine@urugo.rw",
    },
    property: {
      id: "prop-1",
      name: "Kabeza Modern",
      unitNumber: "A-01",
      address: "KK 342 St, Kicukiro",
      district: "Kicukiro",
      propertyType: "Residential Apartment",
    },
    financials: {
      monthlyRentRwf: 200000,
      paymentDueDay: 5,
      advanceMonths: 1,
      totalAdvanceRwf: 200000,
      securityDepositRwf: 200000,
      otherChargesRwf: 0,
      totalInitialAmountRwf: 400000,
      currency: "RWF",
    },
    utilities: undefined,
    tenancyStartDate: "2026-10-01",
    tenancyEndDate: "2027-09-30",
    tenancyDurationMonths: 12,
    language: "en",
    status: "Draft",
    version: 1,
    createdAt: "2026-10-01T08:00:00Z",
    updatedAt: "2026-10-01T08:00:00Z",
    articles: [],
  };

  const merged = {
    ...base,
    ...overrides,
    landlord: { ...base.landlord, ...(overrides.landlord ?? {}) },
    renter: { ...base.renter, ...(overrides.renter ?? {}) },
    property: { ...base.property, ...(overrides.property ?? {}) },
    financials: { ...base.financials, ...(overrides.financials ?? {}) },
  };

  if (!overrides.articles) {
    merged.articles = generateConditionalStandardArticles(
      merged.language,
      merged,
    );
  }
  return merged;
}

test("conditional default articles include security deposit only when greater than zero", () => {
  const withDeposit = makeFullAgreement({
    financials: { securityDepositRwf: 250000 },
  });
  const depositArticle = withDeposit.articles.find(
    (article) => article.standardNumber === 4,
  );
  assert.ok(depositArticle);
  const depositVars = getAgreementVariables(withDeposit, "en");
  const renderedDeposit = renderInterpolatedArticle(depositArticle, depositVars);
  assert.match(renderedDeposit.content, /250,000 RWF/);
  assert.doesNotMatch(renderedDeposit.content, /\{\{.*\}\}/);

  const zeroDeposit = makeFullAgreement({
    financials: { securityDepositRwf: 0 },
  });
  assert.equal(
    zeroDeposit.articles.some((article) => article.standardNumber === 4),
    false,
  );
  assert.equal(getAgreementVariables(zeroDeposit, "en").SECURITY_DEPOSIT, undefined);

  const missingDeposit = makeFullAgreement({
    financials: { securityDepositRwf: undefined },
  });
  assert.equal(
    missingDeposit.articles.some((article) => article.standardNumber === 4),
    false,
  );

  // Excluded conditional articles must not be reported as omitted standard articles
  const deletedWhenZero = getDeletedStandardArticles(
    zeroDeposit.articles,
    zeroDeposit,
  );
  assert.equal(
    deletedWhenZero.some((def) => def.standardNumber === 4),
    false,
  );

  // Creation form must not invent a security deposit when renter has none
  assert.doesNotMatch(createModalSource, /securityDepositRwf \?\? monthlyRent/);
});

test("conditional default articles include utility clauses only when configured", () => {
  const withoutUtilities = makeFullAgreement({ utilities: undefined });
  assert.equal(
    withoutUtilities.articles.some((article) => article.standardNumber === 5),
    false,
  );

  const zeroUtilityContribution = makeFullAgreement({
    financials: { utilityContributionRwf: 0 },
    utilities: { monthlyContributionRwf: 0 },
  });
  assert.equal(
    zeroUtilityContribution.articles.some(
      (article) => article.standardNumber === 5,
    ),
    false,
  );

  const withContribution = makeFullAgreement({
    utilities: {
      arrangement: "shared_contribution",
      monthlyContributionRwf: 30000,
      includesWater: true,
    },
  });
  const utilityArticle = withContribution.articles.find(
    (article) => article.standardNumber === 5,
  );
  assert.ok(utilityArticle);
  const renderedUtility = renderInterpolatedArticle(
    utilityArticle,
    getAgreementVariables(withContribution, "en"),
  );
  assert.match(renderedUtility.content, /30,000 RWF/);
  assert.match(renderedUtility.content, /water \(WASAC\)/);
  assert.doesNotMatch(renderedUtility.content, /\{\{.*\}\}/);
});

test("fixed-term and open-ended default articles swap cleanly with sequential numbering", () => {
  const fixedWithEndDateOnly = makeFullAgreement({
    tenancyEndDate: "2027-06-30",
    tenancyDurationMonths: undefined,
  });
  assert.equal(isOpenEndedAgreement(fixedWithEndDateOnly), false);
  assert.equal(
    fixedWithEndDateOnly.articles.some((a) => a.standardNumber === 2),
    true,
  );
  assert.equal(
    fixedWithEndDateOnly.articles.some((a) => a.standardNumber === 19),
    false,
  );
  const fixedArt2 = fixedWithEndDateOnly.articles.find(
    (a) => a.standardNumber === 2,
  );
  assert.ok(fixedArt2);
  const renderedFixed = renderInterpolatedArticle(
    fixedArt2,
    getAgreementVariables(fixedWithEndDateOnly, "en"),
  );
  assert.match(renderedFixed.content, /30 Jun 2027/);
  assert.doesNotMatch(renderedFixed.content, /\{\{.*\}\}/);

  const openEnded = makeFullAgreement({
    tenancyEndDate: undefined,
    tenancyDurationMonths: undefined,
    financials: { securityDepositRwf: 0, otherChargesRwf: 0 },
    utilities: undefined,
  });
  assert.equal(isOpenEndedAgreement(openEnded), true);
  assert.equal(
    openEnded.articles.some((a) => a.standardNumber === 19),
    true,
  );
  assert.equal(
    openEnded.articles.some((a) => a.standardNumber === 2),
    false,
  );
  assert.deepEqual(
    openEnded.articles.map((a) => a.number),
    openEnded.articles.map((_, i) => i + 1),
  );

  // Other optional financial charges only appear when > 0
  const withOtherCharges = makeFullAgreement({
    financials: { otherChargesRwf: 25000 },
  });
  const otherChargesArticle = withOtherCharges.articles.find(
    (a) => a.standardNumber === 20,
  );
  assert.ok(otherChargesArticle);
  assert.match(
    renderInterpolatedArticle(
      otherChargesArticle,
      getAgreementVariables(withOtherCharges, "en"),
    ).content,
    /25,000 RWF/,
  );
});

test("custom articles remain unaffected when default conditional articles are excluded", () => {
  const noDepositAgreement = makeFullAgreement({
    financials: { securityDepositRwf: 0 },
    utilities: undefined,
  });
  const customDepositArticle = makeArticle("custom-deposit-1", 99, {
    title: "Custom Security Deposit Arrangement",
    content: "Landlord and Renter agreed to a separate key deposit held offline.",
    isStandard: false,
    isCustom: true,
  });

  const combined = insertArticleAt(
    noDepositAgreement.articles,
    customDepositArticle,
    3,
  );
  const resolved = resolveAgreementArticles(noDepositAgreement, combined);

  assert.equal(
    resolved.some((a) => a.standardNumber === 4),
    false,
  );
  assert.equal(
    resolved.some((a) => a.id === "custom-deposit-1"),
    true,
  );
  assert.deepEqual(
    resolved.map((a) => a.number),
    resolved.map((_, index) => index + 1),
  );
});

test("variable replacement never exposes raw placeholders and finalization flags missing info", () => {
  const noDeposit = makeFullAgreement({
    financials: { securityDepositRwf: 0 },
  });
  const vars = getAgreementVariables(noDeposit, "en");
  const customWithPlaceholder = makeArticle("custom-ph", 99, {
    title: "Deposit {{SECURITY_DEPOSIT}}",
    content: "Deposit is {{SECURITY_DEPOSIT}} RWF and {{UNKNOWN_TOKEN}}.",
    isStandard: false,
    isCustom: true,
  });

  // Preview/final renderer must never leak raw {{...}} tokens
  const rendered = renderInterpolatedArticle(customWithPlaceholder, vars);
  assert.doesNotMatch(rendered.title, /\{\{.*\}\}/);
  assert.doesNotMatch(rendered.content, /\{\{.*\}\}/);

  // Validation must detect unresolved placeholders before finalization
  const unresolved = findUnresolvedPlaceholders(
    customWithPlaceholder.content,
    vars,
  );
  assert.deepEqual(unresolved, ["SECURITY_DEPOSIT", "UNKNOWN_TOKEN"]);

  const validationWithPlaceholder = validateAgreementForFinalization(
    noDeposit,
    vars,
    [...noDeposit.articles, customWithPlaceholder],
  );
  assert.equal(validationWithPlaceholder.isValid, false);
  assert.equal(validationWithPlaceholder.unresolvedPlaceholders.length, 1);

  // Missing required agreement fields are flagged before finalization
  const incomplete = makeFullAgreement({
    renter: { name: "" },
    financials: { monthlyRentRwf: 0 },
  });
  const incompleteValidation = validateAgreementForFinalization(
    incomplete,
    getAgreementVariables(incomplete, "en"),
  );
  assert.equal(incompleteValidation.isValid, false);
  assert.ok(incompleteValidation.missingFields.includes("Renter name"));
  assert.ok(incompleteValidation.missingFields.includes("Monthly rent amount"));
});

test("same-page article selection validates visible numbering after conditional exclusions", () => {
  const agreement = makeFullAgreement({
    financials: { securityDepositRwf: 0, otherChargesRwf: 0 },
    utilities: undefined,
  });
  const visible = resolveAgreementArticles(agreement, agreement.articles);

  // Standard #4 (deposit) and #5 (utilities) are excluded, so visible Article 4 is standard #6
  const selected4 = selectVisibleArticleByNumber(visible, "4");
  assert.equal(selected4.ok, true);
  if (selected4.ok) {
    assert.equal(selected4.article.number, 4);
    assert.equal(selected4.article.standardNumber, 6);
    assert.equal(selected4.article.id, "art-std-6");

    // Editing by stable internal id updates the exact visible article and keeps numbering intact
    const updated = updateArticle(visible, selected4.article.id, {
      title: "Updated Care of Premises",
      content: "Updated premises care clause.",
    });
    assert.equal(updated[3].id, selected4.article.id);
    assert.equal(updated[3].title, "Updated Care of Premises");
    assert.deepEqual(
      updated.map((a) => a.number),
      visible.map((a) => a.number),
    );
  }

  // Invalid inputs produce typed errors
  assert.deepEqual(selectVisibleArticleByNumber(visible, ""), {
    ok: false,
    error: "empty",
    min: 1,
    max: visible.length,
  });
  assert.deepEqual(selectVisibleArticleByNumber(visible, "   "), {
    ok: false,
    error: "empty",
    min: 1,
    max: visible.length,
  });
  assert.deepEqual(selectVisibleArticleByNumber(visible, "abc"), {
    ok: false,
    error: "invalid_number",
    min: 1,
    max: visible.length,
  });
  assert.deepEqual(selectVisibleArticleByNumber(visible, "2.5"), {
    ok: false,
    error: "invalid_number",
    min: 1,
    max: visible.length,
  });
  assert.deepEqual(selectVisibleArticleByNumber(visible, "0"), {
    ok: false,
    error: "out_of_range",
    min: 1,
    max: visible.length,
  });
  assert.deepEqual(selectVisibleArticleByNumber(visible, String(visible.length + 1)), {
    ok: false,
    error: "out_of_range",
    min: 1,
    max: visible.length,
  });
});

test("customized standard articles survive display language toggles", () => {
  const agreement = makeFullAgreement();
  const edited = updateArticle(agreement.articles, agreement.articles[0].id, {
    title: "Custom Premises Heading",
  });
  const translated = translateArticlesForDisplay(edited, "rw", "en");
  assert.equal(translated[0].title, "Custom Premises Heading");
  assert.notEqual(translated[1].title, agreement.articles[1].title);
});

test("details page removes old draft message/edit link and wires same-page inline editing", () => {
  // Old draft message and /edit link are removed from SidebarStatusCard
  assert.doesNotMatch(sidebarStatusCardSource, /t\("draftDesc"\)/);
  assert.doesNotMatch(sidebarStatusCardSource, /\/edit/);
  assert.match(sidebarStatusCardSource, /<EditArticlePicker/);

  // Picker validates via selectVisibleArticleByNumber and stays on same page
  assert.match(editArticlePickerSource, /selectVisibleArticleByNumber/);
  assert.match(editArticlePickerSource, /editArticleButton/);
  assert.match(editArticlePickerSource, /role="alert"/);
  assert.doesNotMatch(editArticlePickerSource, /router\.push/);

  // Document preview resolves conditional articles, highlights, scrolls, and edits inline
  assert.match(documentViewSource, /resolveAgreementArticles/);
  assert.match(documentArticleItemSource, /id=\{`contract-article-\$\{article\.id\}`\}/);
  assert.match(documentArticleItemSource, /<InlineDocumentArticleEditor/);
  assert.match(inlineEditorSource, /onSave/);
  assert.match(inlineEditorSource, /onCancel/);

  // Preview hook & shared inline editor hook enforce immutability, smooth scroll, validation, and change review before saving
  assert.match(inlineEditorHookSource, /scrollIntoView\(\{ behavior: "smooth"/);
  assert.match(inlineEditorHookSource, /isAgreementEditable\(agreement\.status\)/);
  assert.match(inlineEditorHookSource, /findUnresolvedPlaceholders/);
  assert.match(previewHookSource, /useInlineArticleEditor/);
  assert.match(previewHookSource, /isAgreementEditable\(agreement\.status\)/);
  assert.match(previewHookSource, /validateAgreementForFinalization/);
  assert.match(previewContainerSource, /<AgreementChangeReviewModal/);
  assert.match(previewContainerSource, /inlineEditor=\{inlineEditor\}/);
  assert.match(sidebarStatusCardSource, /onClick=\{\(\) => onArticlePickerOpenChange\(!isArticlePickerOpen\)\}/);
  assert.match(editorSource, /inlineEditor=\{previewInlineEditor\}/);
  assert.match(editorSource, /onSelectArticleToEdit=\{handleSelectPreviewArticleToEdit\}/);
});

test("placeholder inspection detects dynamic tokens, removed placeholders, and localized labels", () => {
  const article = makeArticle("art-std-3", 3, {
    title: "Monthly Rent",
    content:
      "Rent is {{MONTHLY_RENT}} RWF due on {{PAYMENT_DUE_DAY_ORDINAL}}{{SHORTER_MONTH_NOTE}}.",
    isStandard: true,
    standardNumber: 3,
  });

  assert.deepEqual(extractPlaceholders(article.content), [
    "MONTHLY_RENT",
    "PAYMENT_DUE_DAY_ORDINAL",
    "SHORTER_MONTH_NOTE",
  ]);
  assert.deepEqual(getArticlePlaceholders(article), [
    "MONTHLY_RENT",
    "PAYMENT_DUE_DAY_ORDINAL",
    "SHORTER_MONTH_NOTE",
  ]);

  // Harmless wording edit preserving all {{...}} triggers no removal warning
  assert.deepEqual(
    detectRemovedPlaceholders(
      article,
      "Monthly Rent Terms",
      "Monthly rent is {{MONTHLY_RENT}} RWF payable on the {{PAYMENT_DUE_DAY_ORDINAL}}{{SHORTER_MONTH_NOTE}}.",
    ),
    [],
  );

  // Removing or altering a placeholder detects exactly the affected tokens
  assert.deepEqual(
    detectRemovedPlaceholders(
      article,
      "Monthly Rent Terms",
      "Monthly rent is 200,000 RWF payable on the {{PAYMENT_DUE_DAY_ORDINAL}}.",
    ),
    ["MONTHLY_RENT", "SHORTER_MONTH_NOTE"],
  );

  assert.equal(getPlaceholderDisplayLabel("MONTHLY_RENT", "en"), "Monthly rent");
  assert.equal(
    getPlaceholderDisplayLabel("MONTHLY_RENT", "rw"),
    "Ubukode bw'ukwezi",
  );
  assert.equal(
    getPlaceholderDisplayLabel("CUSTOM_FIELD_NAME", "en"),
    "Custom Field Name",
  );
});

test("articles support direct click/keyboard inline editing and approve/decline placeholder warnings", () => {
  // Click & keyboard activation on editable preview articles with selection guard
  assert.match(documentArticleItemSource, /onClick=\{isClickable \? handleActivate : undefined\}/);
  assert.match(documentArticleItemSource, /window\.getSelection\(\)/);
  assert.match(documentArticleItemSource, /event\.key === "Enter" \|\| event\.key === " "/);
  assert.match(documentArticleItemSource, /onSelectArticle\(article\.id\)/);

  // Unsaved-edit switch guard and delete support in inline editor
  assert.match(inlineEditorHookSource, /unsavedSwitchError/);
  assert.match(inlineEditorHookSource, /detectRemovedPlaceholders/);
  assert.match(inlineEditorHookSource, /getArticlePlaceholders/);
  assert.match(inlineEditorSource, /onDelete/);
  assert.match(inlineEditorSource, /dynamicFieldsHint/);

  // Approve / decline warning modal wired across preview and full editor
  assert.match(placeholderWarningModalSource, /onApprove/);
  assert.match(placeholderWarningModalSource, /onDecline/);
  assert.match(placeholderWarningModalSource, /approveDelete/);
  assert.match(placeholderWarningModalSource, /approveUpdate/);
  assert.match(previewContainerSource, /<PlaceholderWarningModal/);
  assert.match(editorSource, /<PlaceholderWarningModal/);
  assert.match(editorHookSource, /detectRemovedPlaceholders/);
  assert.match(editorHookSource, /getArticlePlaceholders/);
  assert.match(articleCardSource, /dynamicFieldsHint/);
});
