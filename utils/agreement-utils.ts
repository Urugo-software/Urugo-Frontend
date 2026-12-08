import type {
  Agreement,
  AgreementArticle,
  AgreementLanguage,
} from "../types/agreement.types";
import {
  CANONICAL_18_ARTICLES,
  interpolateArticleText,
} from "../data/agreement-templates";
import type { StandardArticleDefinition } from "../data/agreement-templates";
import {
  getAgreementDurationVariables,
  insertArticleAt,
  renumberArticles,
} from "./agreement-workflow";
import {
  buildAgreementVariablesFromContext,
  detectRemovedPlaceholders,
  extractPlaceholders,
  findUnresolvedPlaceholders,
  generateConditionalStandardArticlesFromCatalog,
  getAgreementTerminationVariables,
  getAgreementUtilityVariables,
  getApplicableStandardDefinitionsFromCatalog,
  getArticlePlaceholders,
  getConfiguredUtilityContributionRwf,
  getDeletedStandardArticlesFromCatalog,
  getMissingRequiredAgreementFields,
  getPlaceholderDisplayLabel,
  hasConfiguredOtherCharges,
  hasConfiguredSecurityDeposit,
  hasConfiguredUtilities,
  hasDefinedEndDate,
  isFixedTermAgreement,
  isStandardArticleApplicable,
  resolveAgreementArticlesFromCatalog,
  translateArticlesForDisplayFromCatalog,
  validateAgreementForFinalizationFromCatalog,
} from "./agreement-conditional-articles";
import {
  validateAgreementTemplateFromCatalog,
} from "./agreement-template-preview";
import type {
  AgreementConditionContext,
  AgreementFinalizationValidation,
} from "./agreement-conditional-articles";

export {
  createAgreementVersionDraft,
  deleteArticle,
  insertArticleAt,
  isAgreementEditable,
  isOpenEndedAgreement,
  moveArticleDown,
  moveArticleToIndex,
  moveArticleUp,
  parseOptionalDurationMonths,
  selectVisibleArticleByNumber,
  summarizeArticleChanges,
  updateArticle,
} from "./agreement-workflow";
export type {
  AgreementArticleChanges,
  ArticleSelectionError,
  ArticleSelectionResult,
} from "./agreement-workflow";
export {
  detectRemovedPlaceholders,
  extractPlaceholders,
  findUnresolvedPlaceholders,
  getAgreementTerminationVariables,
  getAgreementUtilityVariables,
  getArticlePlaceholders,
  getConfiguredUtilityContributionRwf,
  getMissingRequiredAgreementFields,
  getPlaceholderDisplayLabel,
  hasConfiguredOtherCharges,
  hasConfiguredSecurityDeposit,
  hasConfiguredUtilities,
  hasDefinedEndDate,
  isFixedTermAgreement,
  isStandardArticleApplicable,
  renumberArticles,
};
export type { AgreementConditionContext, AgreementFinalizationValidation };

export function getApplicableStandardDefinitions(
  context: AgreementConditionContext,
): StandardArticleDefinition[] {
  return getApplicableStandardDefinitionsFromCatalog(
    context,
    CANONICAL_18_ARTICLES,
  );
}

export function generateConditionalStandardArticles(
  language: AgreementLanguage,
  context: AgreementConditionContext,
): AgreementArticle[] {
  return generateConditionalStandardArticlesFromCatalog(
    language,
    context,
    CANONICAL_18_ARTICLES,
  );
}

export function resolveAgreementArticles(
  context: AgreementConditionContext & {
    articles?: AgreementArticle[];
    language?: AgreementLanguage;
  },
  sourceArticles?: AgreementArticle[],
  language?: AgreementLanguage,
): AgreementArticle[] {
  return resolveAgreementArticlesFromCatalog(
    context,
    CANONICAL_18_ARTICLES,
    sourceArticles,
    language,
  );
}

export function validateAgreementForFinalization(
  agreement: Agreement,
  variables: Record<string, string | number | undefined>,
  sourceArticles?: AgreementArticle[],
): AgreementFinalizationValidation {
  return validateAgreementForFinalizationFromCatalog(
    agreement,
    variables,
    CANONICAL_18_ARTICLES,
    sourceArticles,
  );
}

export function validateAgreementTemplate(
  articles: AgreementArticle[],
  language: AgreementLanguage = "en",
): AgreementFinalizationValidation {
  return validateAgreementTemplateFromCatalog(
    articles,
    CANONICAL_18_ARTICLES,
    language,
  );
}

export function getDeletedStandardArticles(
  articles: AgreementArticle[],
  context?: AgreementConditionContext,
): StandardArticleDefinition[] {
  return getDeletedStandardArticlesFromCatalog(
    articles,
    CANONICAL_18_ARTICLES,
    context,
  );
}

export function restoreStandardArticle(
  articles: AgreementArticle[],
  standardNumber: number,
  language: AgreementLanguage,
): AgreementArticle[] {
  const def = CANONICAL_18_ARTICLES.find(
    (item) => item.standardNumber === standardNumber,
  );
  if (!def) return articles;

  if (articles.some((a) => a.standardNumber === standardNumber)) {
    return articles;
  }

  const restored: AgreementArticle = {
    id: `art-std-${standardNumber}-${Date.now()}`,
    number: articles.length + 1,
    standardNumber: def.standardNumber,
    title: language === "rw" ? def.titleRw : def.titleEn,
    content: language === "rw" ? def.contentRw : def.contentEn,
    isStandard: true,
    isCustom: false,
  };

  // Preserve custom article order: insert before the first standard clause with a higher standardNumber
  const insertAt = articles.findIndex(
    (a) =>
      typeof a.standardNumber === "number" && a.standardNumber > standardNumber,
  );

  return insertArticleAt(
    articles,
    restored,
    insertAt === -1 ? articles.length : insertAt,
  );
}

export function translateArticlesForDisplay(
  articles: AgreementArticle[],
  displayLanguage: AgreementLanguage,
  sourceLanguage: AgreementLanguage,
): AgreementArticle[] {
  return translateArticlesForDisplayFromCatalog(
    articles,
    displayLanguage,
    sourceLanguage,
    CANONICAL_18_ARTICLES,
  );
}

export function resetAllToStandardArticles(
  language: AgreementLanguage,
  context?: AgreementConditionContext,
): AgreementArticle[] {
  if (context) {
    return generateConditionalStandardArticles(language, context);
  }
  return CANONICAL_18_ARTICLES.filter(
    (item) => item.standardNumber !== 19 && item.standardNumber !== 20,
  ).map((item, index) => ({
    id: `art-std-${item.standardNumber}`,
    number: index + 1,
    standardNumber: item.standardNumber,
    title: language === "rw" ? item.titleRw : item.titleEn,
    content: language === "rw" ? item.contentRw : item.contentEn,
    isStandard: true,
    isCustom: false,
  }));
}

export function validateArticles(
  articles: AgreementArticle[],
  agreement?: Agreement,
): {
  isValid: boolean;
  errors: string[];
  warnings: string[];
} {
  if (agreement) {
    const variables = getAgreementVariables(agreement);
    const result = validateAgreementForFinalization(
      agreement,
      variables,
      articles,
    );
    return {
      isValid: result.isValid,
      errors: result.errors,
      warnings: result.warnings,
    };
  }

  const errors: string[] = [];
  const warnings: string[] = [];

  if (articles.length === 0) {
    errors.push("The agreement must contain at least one article.");
  }

  articles.forEach((art) => {
    if (!art.title.trim()) {
      errors.push(`Article ${art.number} is missing a title.`);
    }
    if (!art.content.trim()) {
      errors.push(`Article ${art.number} has empty content.`);
    }
  });

  const mandatoryDefs = CANONICAL_18_ARTICLES.filter(
    (d) => d.isMandatory && d.standardNumber !== 19,
  );
  const presentStandardNums = new Set(
    articles.map((a) => a.standardNumber).filter(Boolean),
  );

  mandatoryDefs.forEach((def) => {
    if (!presentStandardNums.has(def.standardNumber)) {
      warnings.push(
        `Standard Article ${def.standardNumber} (${def.titleEn}) is a recommended statutory clause under Rwandan tenancy practice.`,
      );
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

export function formatCurrencyRwf(amount: number): string {
  return (
    new Intl.NumberFormat("en-US", {
      style: "decimal",
      maximumFractionDigits: 0,
    }).format(amount) + " RWF"
  );
}

export function formatDate(
  dateStr: string,
  language: AgreementLanguage = "en",
): string {
  if (!dateStr || dateStr === "PENDING_FIRST_PAYMENT") {
    return language === "rw"
      ? "Gitegereje kwemezwa kw'ubwishyu bwa mbere bwa lwayi"
      : "Pending first rent payment confirmation";
  }
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function getAgreementVariables(
  agreement: Agreement,
  displayLanguage?: AgreementLanguage,
): Record<string, string | number | undefined> {
  const lang = displayLanguage ?? agreement.language;
  const durationVariables = getAgreementDurationVariables(agreement, lang);
  return buildAgreementVariablesFromContext(
    agreement,
    { ...durationVariables },
    lang,
  );
}

export function renderInterpolatedArticle(
  article: AgreementArticle,
  variables: Record<string, string | number | undefined>,
): { title: string; content: string } {
  return {
    title: interpolateArticleText(article.title, variables, {
      stripUnresolved: true,
    }),
    content: interpolateArticleText(article.content, variables, {
      stripUnresolved: true,
    }),
  };
}
