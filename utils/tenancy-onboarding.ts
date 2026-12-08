import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import type { Agreement, AgreementArticle, AgreementLanguage } from "@/types/agreement.types";
import type { LandlordRenterView } from "@/types/landlord-renter";
import {
  findUnresolvedPlaceholders,
  generateConditionalStandardArticles,
  getAgreementVariables,
  renderInterpolatedArticle,
} from "./agreement-utils";
import {
  computeEndDateFromDuration,
  type OnboardingPropertyItem,
  type OnboardingTermsDraft,
} from "./tenancy-onboarding-core";

export * from "./tenancy-onboarding-core";

export interface RenderedAgreementArticle {
  id: string;
  number: number;
  title: string;
  content: string;
  unresolvedTokens: string[];
}

export function buildOnboardingAgreementDraft(input: {
  landlordName: string;
  renter: LandlordRenterView;
  property: OnboardingPropertyItem;
  unit: PropertyUnitDto | null;
  terms: OnboardingTermsDraft;
  language: AgreementLanguage;
  seedArticles?: AgreementArticle[];
}): Agreement {
  const rent = Math.max(0, Number(input.terms.monthlyRent) || 0);
  const deposit = input.terms.securityDeposit.trim()
    ? Math.max(0, Number(input.terms.securityDeposit) || 0)
    : 0;
  const dueDay = Number(input.terms.paymentDueDay) || 1;
  const durationMonths = input.terms.durationMonths.trim()
    ? Number(input.terms.durationMonths)
    : undefined;
  const endDate = computeEndDateFromDuration(input.terms.startDate, input.terms.durationMonths);
  const nowIso = new Date().toISOString();

  const draft: Agreement = {
    id: `draft-${input.renter.id}-${input.property.id}`,
    referenceNumber: "DRAFT",
    landlord: { name: input.landlordName || "Landlord", phone: "", nationalId: "", email: "" },
    renter: { name: input.renter.name, phone: input.renter.phone, nationalId: "", email: "" },
    property: {
      id: input.property.id,
      name: input.property.name,
      unitNumber: input.unit?.displayName || input.property.name,
      address: `${input.property.address}, ${input.property.city}`,
      district: input.property.district,
      propertyType: input.property.type ?? "RESIDENTIAL",
    },
    financials: {
      monthlyRentRwf: rent,
      paymentDueDay: dueDay,
      advanceMonths: 1,
      totalAdvanceRwf: rent,
      securityDepositRwf: deposit,
      totalInitialAmountRwf: rent + deposit,
      currency: "RWF",
    },
    utilities:
      input.terms.includesWater || input.terms.includesElectricity
        ? {
            arrangement: "landlord_included",
            includesWater: input.terms.includesWater,
            includesElectricity: input.terms.includesElectricity,
          }
        : undefined,
    tenancyStartDate: input.terms.startDate,
    tenancyEndDate: endDate ?? undefined,
    tenancyDurationMonths: durationMonths,
    commencementType: "fixed_date",
    language: input.language,
    status: "Draft",
    version: 1,
    createdAt: nowIso,
    updatedAt: nowIso,
    articles: [],
  };

  return {
    ...draft,
    articles: input.seedArticles ?? generateConditionalStandardArticles(input.language, draft),
  };
}

export function generateOnboardingAgreementPreview(input: {
  landlordName: string;
  renter: LandlordRenterView;
  property: OnboardingPropertyItem;
  unit: PropertyUnitDto | null;
  terms: OnboardingTermsDraft;
  language: AgreementLanguage;
  customArticles?: AgreementArticle[];
}): {
  articles: RenderedAgreementArticle[];
  rawArticles: AgreementArticle[];
  hasSecurityDepositClause: boolean;
  isOpenEnded: boolean;
} {
  const deposit = input.terms.securityDeposit.trim()
    ? Math.max(0, Number(input.terms.securityDeposit) || 0)
    : 0;
  const endDate = computeEndDateFromDuration(input.terms.startDate, input.terms.durationMonths);
  const draft = buildOnboardingAgreementDraft({
    ...input,
    seedArticles: input.customArticles,
  });
  const variables = getAgreementVariables(draft, input.language);

  const articles: RenderedAgreementArticle[] = draft.articles.map((article) => {
    const unresolvedTokens = findUnresolvedPlaceholders(article.content, variables);
    const rendered = renderInterpolatedArticle(article, variables);
    const safeContent = rendered.content.replace(/\{\{[A-Z0-9_]+\}\}/g, "").replace(/\s{2,}/g, " ").trim();
    return {
      id: article.id,
      number: article.number,
      title: rendered.title,
      content: safeContent,
      unresolvedTokens,
    };
  });

  return {
    articles,
    rawArticles: draft.articles,
    hasSecurityDepositClause: deposit > 0,
    isOpenEnded: !endDate,
  };
}
