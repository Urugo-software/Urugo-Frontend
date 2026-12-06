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
  const rent = Math.max(0, Number(input.terms.monthlyRent) || 0);
  const deposit = input.terms.securityDeposit.trim()
    ? Math.max(0, Number(input.terms.securityDeposit) || 0)
    : 0;
  const dueDay = Number(input.terms.paymentDueDay) || 1;
  const durationMonths = input.terms.durationMonths.trim()
    ? Number(input.terms.durationMonths)
    : undefined;
  const endDate = computeEndDateFromDuration(
    input.terms.startDate,
    input.terms.durationMonths,
  );

  const agreementDraft: Agreement = {
    id: "preview",
    referenceNumber: "PREVIEW",
    landlord: {
      name: input.landlordName || "Landlord",
      phone: "",
      nationalId: "",
      email: "",
    },
    renter: {
      name: input.renter.name,
      phone: input.renter.phone,
      nationalId: "",
      email: "",
    },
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
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    articles: [],
  };

  const rawArticles =
    input.customArticles ??
    generateConditionalStandardArticles(input.language, agreementDraft);
  const variables = getAgreementVariables(agreementDraft, input.language);

  const articles: RenderedAgreementArticle[] = rawArticles.map((article) => {
    const unresolvedTokens = findUnresolvedPlaceholders(article.content, variables);
    const rendered = renderInterpolatedArticle(article, variables);
    // Never expose raw {{VARIABLE}} tokens to non-technical landlords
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
    rawArticles,
    hasSecurityDepositClause: deposit > 0,
    isOpenEnded: !endDate,
  };
}
