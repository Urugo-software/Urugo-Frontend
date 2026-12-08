import type {
  Agreement,
  AgreementArticle,
  AgreementLanguage,
} from "../types/agreement.types";
import type { StandardArticleDefinition } from "../data/agreement-templates";
import type { AgreementFinalizationValidation } from "./agreement-conditional-articles";

/**
 * Known dynamic template variables that resolve automatically from real
 * landlord, renter, property, unit, and lease data at agreement generation time.
 */
export const SUPPORTED_TEMPLATE_PLACEHOLDERS: ReadonlySet<string> = new Set([
  "LANDLORD_NAME",
  "LANDLORD_PHONE",
  "LANDLORD_ID",
  "LANDLORD_EMAIL",
  "RENTER_NAME",
  "RENTER_PHONE",
  "RENTER_ID",
  "RENTER_EMAIL",
  "PROPERTY_NAME",
  "PROPERTY_ADDRESS",
  "UNIT_NUMBER",
  "MONTHLY_RENT",
  "PAYMENT_DUE_DAY",
  "PAYMENT_DUE_DAY_ORDINAL",
  "SHORTER_MONTH_NOTE",
  "SECURITY_DEPOSIT",
  "OTHER_CHARGES",
  "COMMENCEMENT_DATE",
  "DURATION_TERM",
  "DURATION_MONTHS",
  "DURATION_RENEWAL_CLAUSE",
  "TENANCY_END_DATE",
  "UTILITY_CONTRIBUTION",
  "UTILITY_ARRANGEMENT_CLAUSE",
  "TERMINATION_CLAUSE",
]);

const TEMPLATE_PLACEHOLDER_LABELS: Record<string, { en: string; rw: string }> = {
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
  LANDLORD_PHONE: { en: "Landlord phone", rw: "Telefoni ya nyir'inzu" },
  LANDLORD_ID: { en: "Landlord national ID", rw: "Indangamuntu ya nyir'inzu" },
  LANDLORD_EMAIL: { en: "Landlord email", rw: "Imeyili ya nyir'inzu" },
  RENTER_NAME: { en: "Renter name", rw: "Izina ry'umupangayi" },
  RENTER_PHONE: { en: "Renter phone", rw: "Telefoni y'umupangayi" },
  RENTER_ID: { en: "Renter national ID", rw: "Indangamuntu y'umupangayi" },
  RENTER_EMAIL: { en: "Renter email", rw: "Imeyili y'umupangayi" },
};

function extractTokens(text: string): string[] {
  const tokens = new Set<string>();
  for (const match of text.matchAll(/\{\{([A-Z0-9_]+)\}\}/g)) {
    if (match[1]) tokens.add(match[1]);
  }
  return Array.from(tokens);
}

function formatTemplatePreviewLabel(
  token: string,
  language: AgreementLanguage,
): string {
  const entry = TEMPLATE_PLACEHOLDER_LABELS[token];
  if (entry) return `[${language === "rw" ? entry.rw : entry.en}]`;
  const humanized = token
    .toLowerCase()
    .split("_")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
  return `[${humanized}]`;
}

/**
 * Validates reusable template structure only.
 * Unlike runtime agreement validation (`validateAgreementForFinalization`),
 * template validation NEVER requires real landlord, renter, property, unit,
 * rent, or commencement values and allows dynamic placeholders.
 */
export function validateAgreementTemplateFromCatalog(
  articles: AgreementArticle[],
  definitions: readonly StandardArticleDefinition[],
  language: AgreementLanguage = "en",
): AgreementFinalizationValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  const effectiveArticles = articles.map((article, index) => ({
    ...article,
    number: index + 1,
  }));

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
  }

  const presentStandardNumbers = new Set(
    effectiveArticles
      .map((article) => article.standardNumber)
      .filter((num): num is number => typeof num === "number"),
  );

  for (const def of definitions) {
    if ((def.condition ?? "always") !== "always" || !def.isMandatory) continue;
    if (!presentStandardNumbers.has(def.standardNumber)) {
      const title = language === "rw" ? def.titleRw : def.titleEn;
      warnings.push(
        `Standard Article ${def.standardNumber} (${title}) is a recommended statutory clause under Rwandan tenancy practice.`,
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    missingFields: [],
    unresolvedPlaceholders: [],
  };
}

/**
 * Builds readable, localized variable labels for rendering a template preview.
 * Guarantees no raw `{{TOKEN}}` syntax is shown to ordinary users, while never
 * fabricating or persisting fake tenancy records.
 */
export function buildTemplatePreviewVariables(
  articles: readonly AgreementArticle[],
  language: AgreementLanguage,
): Record<string, string> {
  const isRw = language === "rw";
  const vars: Record<string, string> = {};

  for (const token of SUPPORTED_TEMPLATE_PLACEHOLDERS) {
    vars[token] = formatTemplatePreviewLabel(token, language);
  }

  vars.SHORTER_MONTH_NOTE = "";
  vars.PAYMENT_DUE_DAY_ORDINAL = isRw
    ? "[Itariki yo kwishyura buri kwezi]"
    : "[Monthly due day]";
  vars.DURATION_TERM = isRw
    ? "[Igihe cy'ubukode cyagenwe]"
    : "[Configured tenancy duration]";
  vars.DURATION_RENEWAL_CLAUSE = isRw
    ? "[Amabwiriza yo kuvugurura cyangwa kurangira kw'amasezerano]"
    : "[Configured renewal or expiry terms]";
  vars.UTILITY_ARRANGEMENT_CLAUSE = isRw
    ? "[Amabwiriza y'amazi, amashanyarazi n'izindi serivisi nk'uko byagenwe mu bukode]"
    : "[Configured water, electricity, and utility responsibility terms]";
  vars.TERMINATION_CLAUSE = isRw
    ? "[Amabwiriza yo gusesa amasezerano (kumenyesha mbere y'iminsi 30)]"
    : "[Configured termination notice terms (at least 30 days written notice)]";

  for (const article of articles) {
    for (const token of [...extractTokens(article.title), ...extractTokens(article.content)]) {
      if (!(token in vars)) {
        vars[token] = formatTemplatePreviewLabel(token, language);
      }
    }
  }

  return vars;
}

/**
 * Builds an ephemeral preview-only Agreement projection for template previewing.
 * Never persisted to the database; replaces empty tenancy fields with readable
 * localized labels so the A4 document preview is clean and understandable.
 */
export function buildTemplatePreviewAgreement(
  templateAgreement: Agreement,
  displayLanguage: AgreementLanguage,
): Agreement {
  const isRw = displayLanguage === "rw";
  const label = (en: string, rw: string) => (isRw ? `[${rw}]` : `[${en}]`);

  return {
    ...templateAgreement,
    landlord: {
      name:
        templateAgreement.landlord.name.trim() ||
        label("Landlord Full Name", "Izina ryuzuye rya Nyir'inzu"),
      phone:
        templateAgreement.landlord.phone.trim() ||
        label("Landlord Phone", "Telefoni ya Nyir'inzu"),
      nationalId:
        templateAgreement.landlord.nationalId.trim() ||
        label("Landlord National ID", "Indangamuntu ya Nyir'inzu"),
      email:
        templateAgreement.landlord.email.trim() ||
        label("Landlord Email", "Imeyili ya Nyir'inzu"),
      address: templateAgreement.landlord.address,
    },
    renter: {
      name:
        templateAgreement.renter.name.trim() ||
        label("Renter Full Name", "Izina ryuzuye ry'Umukode"),
      phone:
        templateAgreement.renter.phone.trim() ||
        label("Renter Phone", "Telefoni y'Umukode"),
      nationalId:
        templateAgreement.renter.nationalId.trim() ||
        label("Renter National ID", "Indangamuntu y'Umukode"),
      email:
        templateAgreement.renter.email.trim() ||
        label("Renter Email", "Imeyili y'Umukode"),
    },
    property: {
      ...templateAgreement.property,
      name:
        templateAgreement.property.name.trim() ||
        label("Property Name", "Izina ry'Inzu"),
      unitNumber:
        templateAgreement.property.unitNumber.trim() ||
        label("Unit Number", "Nimero y'Umuryango"),
      address:
        templateAgreement.property.address.trim() ||
        label("Property Address", "Aderesi y'Inzu"),
      district:
        templateAgreement.property.district.trim() ||
        label("District", "Akarere"),
      propertyType:
        templateAgreement.property.propertyType.trim() ||
        (isRw ? "Inzu yo guturamo" : "Residential"),
    },
  };
}

/**
 * Detects whether a template explicitly includes security deposit or utility
 * clauses so template preview schedules mirror configured template clauses.
 */
export function detectTemplateClauseFeatures(
  articles: readonly AgreementArticle[],
): { hasSecurityDepositClause: boolean; hasUtilityClause: boolean; hasOtherChargesClause: boolean } {
  let hasSecurityDepositClause = false;
  let hasUtilityClause = false;
  let hasOtherChargesClause = false;

  for (const article of articles) {
    const tokens = [...extractTokens(article.title), ...extractTokens(article.content)];
    if (article.standardNumber === 4 || tokens.includes("SECURITY_DEPOSIT")) {
      hasSecurityDepositClause = true;
    }
    if (
      article.standardNumber === 5 ||
      tokens.includes("UTILITY_CONTRIBUTION") ||
      tokens.includes("UTILITY_ARRANGEMENT_CLAUSE")
    ) {
      hasUtilityClause = true;
    }
    if (article.standardNumber === 20 || tokens.includes("OTHER_CHARGES")) {
      hasOtherChargesClause = true;
    }
  }

  return { hasSecurityDepositClause, hasUtilityClause, hasOtherChargesClause };
}
