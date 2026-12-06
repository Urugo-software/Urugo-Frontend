import type {
  Agreement,
  AgreementArticle,
  AgreementLanguage,
} from "../types/agreement.types";
import type { StandardArticleDefinition } from "../data/agreement-templates";

export type AgreementConditionContext = Partial<
  Pick<
    Agreement,
    | "financials"
    | "utilities"
    | "tenancyStartDate"
    | "tenancyEndDate"
    | "tenancyDurationMonths"
    | "commencementType"
    | "commencementStatus"
    | "firstPaymentConfirmedAt"
  >
>;

const OPTIONAL_EMPTY_TOKENS: ReadonlySet<string> = new Set([
  "SHORTER_MONTH_NOTE",
]);

function formatRwfAmount(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "decimal",
    maximumFractionDigits: 0,
  }).format(amount);
}

function renumberSequentially(
  articles: AgreementArticle[],
): AgreementArticle[] {
  return articles.map((article, index) => ({
    ...article,
    number: index + 1,
  }));
}

function getOrdinalSuffixLocal(day: number): string {
  const j = day % 10;
  const k = day % 100;
  if (j === 1 && k !== 11) return "st";
  if (j === 2 && k !== 12) return "nd";
  if (j === 3 && k !== 13) return "rd";
  return "th";
}

function formatDateLocal(
  dateStr: string,
  language: AgreementLanguage = "en",
): string {
  if (!dateStr || dateStr === "PENDING_FIRST_PAYMENT") {
    return language === "rw"
      ? "Gitegereje kwemezwa kw'ubwishyu bwa mbere bwa lwayi"
      : "Pending first rent payment confirmation";
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function hasConfiguredSecurityDeposit(
  context: AgreementConditionContext,
): boolean {
  const deposit = context.financials?.securityDepositRwf;
  return typeof deposit === "number" && Number.isFinite(deposit) && deposit > 0;
}

export function getConfiguredUtilityContributionRwf(
  context: AgreementConditionContext,
): number | undefined {
  const fromUtilities = context.utilities?.monthlyContributionRwf;
  if (
    typeof fromUtilities === "number" &&
    Number.isFinite(fromUtilities) &&
    fromUtilities > 0
  ) {
    return fromUtilities;
  }

  const fromFinancials = context.financials?.utilityContributionRwf;
  if (
    typeof fromFinancials === "number" &&
    Number.isFinite(fromFinancials) &&
    fromFinancials > 0
  ) {
    return fromFinancials;
  }

  return undefined;
}

export function hasConfiguredUtilities(
  context: AgreementConditionContext,
): boolean {
  if (getConfiguredUtilityContributionRwf(context) !== undefined) {
    return true;
  }

  const utilities = context.utilities;
  if (!utilities) return false;

  return Boolean(
    utilities.arrangement ||
      utilities.includesWater === true ||
      utilities.includesElectricity === true ||
      utilities.description?.trim(),
  );
}

export function hasConfiguredOtherCharges(
  context: AgreementConditionContext,
): boolean {
  const otherCharges = context.financials?.otherChargesRwf;
  return (
    typeof otherCharges === "number" &&
    Number.isFinite(otherCharges) &&
    otherCharges > 0
  );
}

export function hasDefinedEndDate(context: AgreementConditionContext): boolean {
  return (
    typeof context.tenancyEndDate === "string" &&
    context.tenancyEndDate.trim().length > 0
  );
}

export function isFixedTermAgreement(
  context: AgreementConditionContext,
): boolean {
  if (hasDefinedEndDate(context)) return true;
  const duration = context.tenancyDurationMonths;
  return (
    typeof duration === "number" && Number.isFinite(duration) && duration > 0
  );
}

export function isStandardArticleApplicable(
  definition: StandardArticleDefinition,
  context: AgreementConditionContext,
): boolean {
  switch (definition.condition ?? "always") {
    case "always":
      return true;
    case "security_deposit_positive":
      return hasConfiguredSecurityDeposit(context);
    case "utilities_configured":
      return hasConfiguredUtilities(context);
    case "fixed_term_tenancy":
      return isFixedTermAgreement(context);
    case "open_ended_tenancy":
      return !isFixedTermAgreement(context);
    case "other_charges_positive":
      return hasConfiguredOtherCharges(context);
    default:
      return true;
  }
}

export function getApplicableStandardDefinitionsFromCatalog(
  context: AgreementConditionContext,
  definitions: readonly StandardArticleDefinition[],
): StandardArticleDefinition[] {
  return definitions.filter((def) => isStandardArticleApplicable(def, context));
}

export function createStandardArticleFromDefinition(
  definition: StandardArticleDefinition,
  language: AgreementLanguage,
  number: number,
): AgreementArticle {
  return {
    id: `art-std-${definition.standardNumber}`,
    number,
    standardNumber: definition.standardNumber,
    title: language === "rw" ? definition.titleRw : definition.titleEn,
    content: language === "rw" ? definition.contentRw : definition.contentEn,
    isStandard: true,
    isCustom: false,
  };
}

export function generateConditionalStandardArticlesFromCatalog(
  language: AgreementLanguage,
  context: AgreementConditionContext,
  definitions: readonly StandardArticleDefinition[],
): AgreementArticle[] {
  return getApplicableStandardDefinitionsFromCatalog(context, definitions).map(
    (def, index) => createStandardArticleFromDefinition(def, language, index + 1),
  );
}

function isUnmodifiedCanonicalArticle(
  article: AgreementArticle,
  definition: StandardArticleDefinition,
): boolean {
  const title = article.title.trim();
  const content = article.content.trim();
  return (
    (title === definition.titleEn.trim() &&
      content === definition.contentEn.trim()) ||
    (title === definition.titleRw.trim() &&
      content === definition.contentRw.trim())
  );
}

export function resolveAgreementArticlesFromCatalog(
  context: AgreementConditionContext & {
    articles?: AgreementArticle[];
    language?: AgreementLanguage;
  },
  definitions: readonly StandardArticleDefinition[],
  sourceArticles?: AgreementArticle[],
  language?: AgreementLanguage,
): AgreementArticle[] {
  const articles = sourceArticles ?? context.articles ?? [];
  const lang = language ?? context.language ?? "en";
  const presentStandardNumbers = new Set(
    articles
      .filter((article) => article.isStandard && !article.isCustom)
      .map((article) => article.standardNumber)
      .filter((num): num is number => typeof num === "number"),
  );

  const openEndedDef = definitions.find((def) => def.standardNumber === 19);
  const fixedTermDef = definitions.find((def) => def.standardNumber === 2);

  const filtered: AgreementArticle[] = [];

  for (const article of articles) {
    if (!article.isStandard || article.isCustom) {
      filtered.push(article);
      continue;
    }

    if (typeof article.standardNumber !== "number") {
      filtered.push(article);
      continue;
    }

    const definition = definitions.find(
      (def) => def.standardNumber === article.standardNumber,
    );
    if (!definition) {
      filtered.push(article);
      continue;
    }

    if (isStandardArticleApplicable(definition, context)) {
      filtered.push(article);
      continue;
    }

    if (
      definition.standardNumber === 2 &&
      !isFixedTermAgreement(context) &&
      !presentStandardNumbers.has(19) &&
      openEndedDef &&
      isUnmodifiedCanonicalArticle(article, definition)
    ) {
      filtered.push({
        ...createStandardArticleFromDefinition(
          openEndedDef,
          lang,
          article.number,
        ),
        id: article.id,
      });
      continue;
    }

    if (
      definition.standardNumber === 19 &&
      isFixedTermAgreement(context) &&
      !presentStandardNumbers.has(2) &&
      fixedTermDef &&
      isUnmodifiedCanonicalArticle(article, definition)
    ) {
      filtered.push({
        ...createStandardArticleFromDefinition(
          fixedTermDef,
          lang,
          article.number,
        ),
        id: article.id,
      });
    }
  }

  return renumberSequentially(filtered);
}

export function getDeletedStandardArticlesFromCatalog(
  articles: AgreementArticle[],
  definitions: readonly StandardArticleDefinition[],
  context?: AgreementConditionContext,
): StandardArticleDefinition[] {
  const existingStandardNums = new Set(
    articles
      .map((a) => a.standardNumber)
      .filter((n): n is number => typeof n === "number"),
  );

  const candidateDefinitions = context
    ? getApplicableStandardDefinitionsFromCatalog(context, definitions)
    : definitions.filter(
        (def) => def.standardNumber !== 19 && def.standardNumber !== 20,
      );

  return candidateDefinitions.filter(
    (def) => !existingStandardNums.has(def.standardNumber),
  );
}

export function translateArticlesForDisplayFromCatalog(
  articles: AgreementArticle[],
  displayLanguage: AgreementLanguage,
  sourceLanguage: AgreementLanguage,
  definitions: readonly StandardArticleDefinition[],
): AgreementArticle[] {
  if (displayLanguage === sourceLanguage) return articles;

  return articles.map((art) => {
    if (art.isStandard && art.standardNumber) {
      const def = definitions.find(
        (d) => d.standardNumber === art.standardNumber,
      );
      if (def) {
        const expectedSourceTitle =
          sourceLanguage === "rw" ? def.titleRw : def.titleEn;
        const expectedSourceContent =
          sourceLanguage === "rw" ? def.contentRw : def.contentEn;
        const isCustomized =
          art.title.trim() !== expectedSourceTitle.trim() ||
          art.content.trim() !== expectedSourceContent.trim();

        if (!isCustomized) {
          return {
            ...art,
            title: displayLanguage === "rw" ? def.titleRw : def.titleEn,
            content: displayLanguage === "rw" ? def.contentRw : def.contentEn,
          };
        }
      }
    }
    return art;
  });
}

export interface AgreementUtilityVariables {
  UTILITY_CONTRIBUTION: string | undefined;
  UTILITY_ARRANGEMENT_CLAUSE: string | undefined;
}

export function getAgreementUtilityVariables(
  context: AgreementConditionContext,
  language: AgreementLanguage,
): AgreementUtilityVariables {
  if (!hasConfiguredUtilities(context)) {
    return {
      UTILITY_CONTRIBUTION: undefined,
      UTILITY_ARRANGEMENT_CLAUSE: undefined,
    };
  }

  const isRw = language === "rw";
  const contribution = getConfiguredUtilityContributionRwf(context);
  const contributionFormatted =
    contribution !== undefined ? formatRwfAmount(contribution) : undefined;
  const utilities = context.utilities;
  const includedListEn: string[] = [];
  const includedListRw: string[] = [];

  if (utilities?.includesWater) {
    includedListEn.push("water (WASAC)");
    includedListRw.push("amazi (WASAC)");
  }
  if (utilities?.includesElectricity) {
    includedListEn.push("electricity (EUCL / Cashpower)");
    includedListRw.push("amashanyarazi (EUCL / Cashpower)");
  }

  const clauses: string[] = [];

  if (contributionFormatted) {
    clauses.push(
      isRw
        ? `Umukode azajya atanga umusanzu w'amazi, amashanyarazi n'izindi serivisi ungana na ${contributionFormatted} RWF buri kwezi hamwe n'ubukode bw'ukwezi.`
        : `The Renter shall pay a configured monthly utility contribution of ${contributionFormatted} RWF alongside the monthly rent.`,
    );
  }

  if (includedListEn.length > 0) {
    clauses.push(
      isRw
        ? `Ubu buryo bwa serivisi bukubiyemo ${includedListRw.join(" na ")} nk'uko byumvikanyweho mu miterere y'ubukode.`
        : `The configured utility arrangement covers ${includedListEn.join(" and ")} as part of the tenancy terms.`,
    );
  }

  if (
    utilities?.arrangement === "landlord_included" &&
    includedListEn.length === 0
  ) {
    clauses.push(
      isRw
        ? "Serivisi z'ingenzi zigenwe muri ubu bukode zishyurwa na Nyir'inzu nk'uko byumvikanyweho, izindi serivisi zihariye zikishyurwa n'Umukode."
        : "Configured basic utilities for the premises are covered by the Landlord as agreed, while optional personal services remain the Renter's responsibility.",
    );
  }

  if (
    utilities?.arrangement === "renter_pays_direct" ||
    (clauses.length === 0 && !utilities?.description?.trim())
  ) {
    clauses.push(
      isRw
        ? "Umukode ni we ufite inshingano zo kwishyura amazi yakoresheje (WASAC), amashanyarazi (EUCL / Cashpower), amafaranga y'isuku no gutwara imyanda, ndetse n'itumanaho cyangwa interineti. Umukode asabwa kwerekana inyemezabwishyu zerekana ko nta mazi cyangwa umuriro arimo igihe avuye mu nzu."
        : "The Renter is solely responsible for payment of all utilities consumed during the tenancy, including metered water (WASAC), prepaid electricity (EUCL / Cashpower), garbage collection, sanitation fees, and private telecommunications or internet services. The Renter shall furnish receipt copies of cleared utility dues upon vacating the premises.",
    );
  }

  if (utilities?.description?.trim()) {
    clauses.push(utilities.description.trim());
  }

  return {
    UTILITY_CONTRIBUTION: contributionFormatted,
    UTILITY_ARRANGEMENT_CLAUSE: clauses.join(" "),
  };
}

export function getAgreementTerminationVariables(
  context: AgreementConditionContext,
  language: AgreementLanguage,
): { TERMINATION_CLAUSE: string } {
  const isRw = language === "rw";

  if (!isFixedTermAgreement(context)) {
    return {
      TERMINATION_CLAUSE: isRw
        ? "Buri ruhande rushobora gusesa aya masezerano y'igihe kitazwi binyuze mu kumenyesha urundi ruhande mu nyandiko nibura iminsi mirongo itatu (30) mbere y'itariki yo kuva mu nzu, hatabayeho ihazabu y'igihe kitagenwe."
        : "Either party may terminate this open-ended tenancy at any time by serving written notice of at least thirty (30) calendar days to the other party prior to the intended vacation date.",
    };
  }

  return {
    TERMINATION_CLAUSE: isRw
      ? "Buri ruhande rushobora gusesa aya masezerano ku mpera z'igihe cyumvikanyweho binyuze mu kumenyesha urundi ruhande mu nyandiko nibura iminsi mirongo itatu (30) mbere. Gusesa amasezerano mbere y'igihe nta mpamvu ifatika bisaba kumenyesha mbere y'iminsi 30 no kwishyura indishyi ingana n'ubukode bw'ukwezi kumwe."
      : "Either party may terminate this agreement at the conclusion of the initial lease period by serving a written notice of at least thirty (30) calendar days to the other party. Early termination without cause requires thirty (30) days notice and payment of one month's rent as contractual compensation.",
  };
}

export function buildAgreementVariablesFromContext(
  agreement: Agreement,
  durationVariables: Record<string, string | number | undefined>,
  displayLanguage?: AgreementLanguage,
): Record<string, string | number | undefined> {
  const lang = displayLanguage ?? agreement.language;
  const dueDay = agreement.financials.paymentDueDay || 1;
  const ordinal = `${dueDay}${getOrdinalSuffixLocal(dueDay)}`;
  const shorterMonthNote =
    dueDay >= 29
      ? lang === "rw"
        ? " (cyangwa umunsi wa nyuma w'ukwezi kugufi)"
        : " (or the final calendar day of shorter months)"
      : "";

  let commencementDisplay = "";
  if (
    agreement.commencementType === "first_payment_confirmation" &&
    !agreement.firstPaymentConfirmedAt
  ) {
    commencementDisplay =
      lang === "rw"
        ? "itariki ubwishyu bwa mbere bwa lwayi buzaba bwemejweho"
        : "the date the first rent payment is successfully confirmed";
  } else {
    commencementDisplay = formatDateLocal(
      agreement.firstPaymentConfirmedAt || agreement.tenancyStartDate,
      lang,
    );
  }

  const utilityVariables = getAgreementUtilityVariables(agreement, lang);
  const terminationVariables = getAgreementTerminationVariables(agreement, lang);
  const hasRent =
    typeof agreement.financials.monthlyRentRwf === "number" &&
    Number.isFinite(agreement.financials.monthlyRentRwf) &&
    agreement.financials.monthlyRentRwf > 0;
  const hasDeposit = hasConfiguredSecurityDeposit(agreement);
  const hasOtherCharges = hasConfiguredOtherCharges(agreement);

  return {
    LANDLORD_NAME: agreement.landlord.name?.trim() || undefined,
    LANDLORD_PHONE: agreement.landlord.phone?.trim() || undefined,
    LANDLORD_ID: agreement.landlord.nationalId?.trim() || undefined,
    LANDLORD_EMAIL: agreement.landlord.email?.trim() || undefined,
    RENTER_NAME: agreement.renter.name?.trim() || undefined,
    RENTER_PHONE: agreement.renter.phone?.trim() || undefined,
    RENTER_ID: agreement.renter.nationalId?.trim() || undefined,
    RENTER_EMAIL: agreement.renter.email?.trim() || undefined,
    PROPERTY_NAME: agreement.property.name?.trim() || undefined,
    PROPERTY_ADDRESS: agreement.property.address?.trim() || undefined,
    UNIT_NUMBER: agreement.property.unitNumber?.trim() || undefined,
    MONTHLY_RENT: hasRent
      ? formatRwfAmount(agreement.financials.monthlyRentRwf)
      : undefined,
    PAYMENT_DUE_DAY: dueDay,
    PAYMENT_DUE_DAY_ORDINAL: ordinal,
    SHORTER_MONTH_NOTE: shorterMonthNote,
    SECURITY_DEPOSIT: hasDeposit
      ? formatRwfAmount(agreement.financials.securityDepositRwf)
      : undefined,
    OTHER_CHARGES: hasOtherCharges
      ? formatRwfAmount(agreement.financials.otherChargesRwf ?? 0)
      : undefined,
    COMMENCEMENT_DATE: commencementDisplay || undefined,
    ...durationVariables,
    ...utilityVariables,
    ...terminationVariables,
  };
}

export function findUnresolvedPlaceholders(
  text: string,
  variables: Record<string, string | number | undefined>,
): string[] {
  const unresolved = new Set<string>();
  const matches = text.matchAll(/\{\{([A-Z0-9_]+)\}\}/g);

  for (const match of matches) {
    const key = match[1];
    if (!key) continue;
    const value = variables[key];
    const isEmpty =
      value === undefined ||
      value === null ||
      (typeof value === "string" && value.trim() === "");

    if (isEmpty && !OPTIONAL_EMPTY_TOKENS.has(key)) {
      unresolved.add(key);
    }
  }

  return Array.from(unresolved);
}

const PLACEHOLDER_LABELS: Record<string, { en: string; rw: string }> = {
  PROPERTY_NAME: { en: "Property name", rw: "Izina ry'inzu" },
  PROPERTY_ADDRESS: { en: "Property address", rw: "Aderesi y'inzu" },
  UNIT_NUMBER: { en: "Unit number", rw: "Nimero y'umuryango" },
  COMMENCEMENT_DATE: { en: "Commencement date", rw: "Itariki yo gutangira" },
  DURATION_TERM: { en: "Tenancy duration", rw: "Igihe cy'ubukode" },
  DURATION_MONTHS: { en: "Duration in months", rw: "Umubare w'amezi" },
  DURATION_RENEWAL_CLAUSE: { en: "Renewal wording", rw: "Amabwiriza yo kuvugurura" },
  TENANCY_END_DATE: { en: "Lease end date", rw: "Itariki yo kurangiriraho" },
  MONTHLY_RENT: { en: "Monthly rent", rw: "Ubukode bw'ukwezi" },
  PAYMENT_DUE_DAY: { en: "Monthly due day", rw: "Itariki yo kwishyura" },
  PAYMENT_DUE_DAY_ORDINAL: { en: "Monthly due day", rw: "Itariki yo kwishyura" },
  SHORTER_MONTH_NOTE: { en: "Short-month due note", rw: "Icyitonderwa cy'ukwezi kugufi" },
  SECURITY_DEPOSIT: { en: "Security deposit", rw: "Ingwate y'ubukode" },
  UTILITY_CONTRIBUTION: { en: "Utility contribution", rw: "Umusanzu w'amazi n'umuriro" },
  UTILITY_ARRANGEMENT_CLAUSE: { en: "Utility terms", rw: "Amabwiriza y'amazi n'umuriro" },
  OTHER_CHARGES: { en: "Additional initial charges", rw: "Andi mafaranga y'intangiriro" },
  TERMINATION_CLAUSE: { en: "Termination notice terms", rw: "Amabwiriza yo gusesa amasezerano" },
  LANDLORD_NAME: { en: "Landlord name", rw: "Izina rya nyir'inzu" },
  RENTER_NAME: { en: "Renter name", rw: "Izina ry'umupangayi" },
};

export function extractPlaceholders(text: string): string[] {
  const tokens = new Set<string>();
  for (const match of text.matchAll(/\{\{([A-Z0-9_]+)\}\}/g)) {
    if (match[1]) tokens.add(match[1]);
  }
  return Array.from(tokens);
}

export function getArticlePlaceholders(
  article: Pick<AgreementArticle, "title" | "content">,
): string[] {
  return Array.from(
    new Set([
      ...extractPlaceholders(article.title),
      ...extractPlaceholders(article.content),
    ]),
  );
}

export function detectRemovedPlaceholders(
  originalArticle: Pick<AgreementArticle, "title" | "content">,
  nextTitle: string,
  nextContent: string,
): string[] {
  const originalTokens = getArticlePlaceholders(originalArticle);
  if (originalTokens.length === 0) return [];
  const nextTokens = new Set([
    ...extractPlaceholders(nextTitle),
    ...extractPlaceholders(nextContent),
  ]);
  return originalTokens.filter((token) => !nextTokens.has(token));
}

export function getPlaceholderDisplayLabel(
  token: string,
  language: AgreementLanguage = "en",
): string {
  const entry = PLACEHOLDER_LABELS[token];
  if (entry) return language === "rw" ? entry.rw : entry.en;
  return token
    .toLowerCase()
    .split("_")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

export interface AgreementFinalizationValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  missingFields: string[];
  unresolvedPlaceholders: Array<{
    articleId: string;
    articleNumber: number;
    placeholders: string[];
  }>;
}

export function getMissingRequiredAgreementFields(
  agreement: Agreement,
): string[] {
  const missing: string[] = [];

  if (!agreement.landlord.name?.trim()) missing.push("Landlord name");
  if (!agreement.renter.name?.trim()) missing.push("Renter name");
  if (!agreement.property.name?.trim()) missing.push("Property name");
  if (!agreement.property.address?.trim()) missing.push("Property address");
  if (!agreement.property.unitNumber?.trim()) missing.push("Unit number");

  if (
    typeof agreement.financials.monthlyRentRwf !== "number" ||
    !Number.isFinite(agreement.financials.monthlyRentRwf) ||
    agreement.financials.monthlyRentRwf <= 0
  ) {
    missing.push("Monthly rent amount");
  }

  if (
    typeof agreement.financials.paymentDueDay !== "number" ||
    !Number.isInteger(agreement.financials.paymentDueDay) ||
    agreement.financials.paymentDueDay < 1 ||
    agreement.financials.paymentDueDay > 31
  ) {
    missing.push("Payment due day");
  }

  const isPendingFirstPayment =
    agreement.commencementType === "first_payment_confirmation" &&
    agreement.commencementStatus === "pending_first_payment";

  if (!isPendingFirstPayment && !agreement.tenancyStartDate?.trim()) {
    missing.push("Commencement date");
  }

  return missing;
}

export function validateAgreementForFinalizationFromCatalog(
  agreement: Agreement,
  variables: Record<string, string | number | undefined>,
  definitions: readonly StandardArticleDefinition[],
  sourceArticles?: AgreementArticle[],
): AgreementFinalizationValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  const unresolvedPlaceholders: AgreementFinalizationValidation["unresolvedPlaceholders"] =
    [];

  const missingFields = getMissingRequiredAgreementFields(agreement);
  for (const field of missingFields) {
    errors.push(`Missing required agreement information: ${field}.`);
  }

  const effectiveArticles = resolveAgreementArticlesFromCatalog(
    agreement,
    definitions,
    sourceArticles ?? agreement.articles,
  );

  if (effectiveArticles.length === 0) {
    errors.push("The agreement must contain at least one article.");
  }

  for (const article of effectiveArticles) {
    if (!article.title.trim()) {
      errors.push(`Article ${article.number} is missing a title.`);
    }
    if (!article.content.trim()) {
      errors.push(`Article ${article.number} has empty content.`);
    }

    const articlePlaceholders = Array.from(
      new Set([
        ...findUnresolvedPlaceholders(article.title, variables),
        ...findUnresolvedPlaceholders(article.content, variables),
      ]),
    );

    if (articlePlaceholders.length > 0) {
      unresolvedPlaceholders.push({
        articleId: article.id,
        articleNumber: article.number,
        placeholders: articlePlaceholders,
      });
      errors.push(
        `Article ${article.number} references unconfigured information (${articlePlaceholders.join(", ")}).`,
      );
    }
  }

  const applicableMandatoryDefs = getApplicableStandardDefinitionsFromCatalog(
    agreement,
    definitions,
  ).filter((def) => def.isMandatory);
  const presentStandardNumbers = new Set(
    effectiveArticles
      .map((article) => article.standardNumber)
      .filter((num): num is number => typeof num === "number"),
  );

  for (const def of applicableMandatoryDefs) {
    if (!presentStandardNumbers.has(def.standardNumber)) {
      warnings.push(
        `Standard Article ${def.standardNumber} (${def.titleEn}) is a recommended statutory clause under Rwandan tenancy practice.`,
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    missingFields,
    unresolvedPlaceholders,
  };
}
