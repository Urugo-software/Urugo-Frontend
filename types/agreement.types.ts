export type AgreementStatus =
  | "Draft"
  | "Ready for Review"
  | "Sent"
  | "Viewed"
  | "Changes Requested"
  | "Awaiting Renter Signature"
  | "Awaiting Landlord Signature"
  | "Signed"
  | "Declined"
  | "Expired"
  | "Superseded"
  | "Cancelled";

export type AgreementLanguage = "en" | "rw";

export interface AgreementArticle {
  id: string;
  number: number;
  standardNumber?: number;
  title: string;
  content: string;
  isStandard: boolean;
  isCustom?: boolean;
}

export interface AgreementParty {
  name: string;
  phone: string;
  nationalId: string;
  email: string;
  address?: string;
}

export interface AgreementProperty {
  id: string;
  name: string;
  unitNumber: string;
  address: string;
  district: string;
  propertyType: string;
}

export interface AgreementFinancials {
  monthlyRentRwf: number;
  paymentDueDay: number;
  advanceMonths: number;
  totalAdvanceRwf: number;
  securityDepositRwf: number;
  utilityContributionRwf?: number;
  otherChargesRwf?: number;
  totalInitialAmountRwf: number;
  currency: "RWF";
}

export type AgreementUtilityArrangement =
  | "renter_pays_direct"
  | "landlord_included"
  | "shared_contribution";

export interface AgreementUtilityConfiguration {
  arrangement?: AgreementUtilityArrangement;
  monthlyContributionRwf?: number;
  includesWater?: boolean;
  includesElectricity?: boolean;
  description?: string;
}

export interface RenterChangeRequest {
  id: string;
  articleId: string;
  articleNumber: number;
  articleTitle: string;
  requestedChange: string;
  reason: string;
  status: "Pending" | "Accepted" | "Declined";
  createdAt: string;
}

export interface AgreementSignature {
  signedBy: string;
  nationalId?: string;
  signedAt: string;
  signatureType: "Electronic" | "Physical Upload";
  ipAddress?: string;
}

export interface Agreement {
  id: string;
  referenceNumber: string;
  landlord: AgreementParty;
  renter: AgreementParty;
  property: AgreementProperty;
  financials: AgreementFinancials;
  utilities?: AgreementUtilityConfiguration;
  tenancyStartDate: string;
  tenancyEndDate?: string;
  tenancyDurationMonths?: number;
  commencementType?: "fixed_date" | "first_payment_confirmation";
  commencementStatus?: "pending_first_payment" | "confirmed";
  firstPaymentConfirmedAt?: string;
  language: AgreementLanguage;
  status: AgreementStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  articles: AgreementArticle[];
  renterSignature?: AgreementSignature;
  landlordSignature?: AgreementSignature;
  changeRequests?: RenterChangeRequest[];
  supersededBy?: string;
  supersedes?: string;
}

export interface SavedAgreementTemplate {
  id: string;
  name: string;
  description: string;
  language: AgreementLanguage;
  lastModified: string;
  articles: AgreementArticle[];
}

export interface ActivityItem {
  title: string;
  date: string;
  detail: string;
  status: "completed" | "pending" | "attention";
}

export type AgreementFilterTab =
  | "all"
  | "drafts"
  | "changes_requested"
  | "in_review"
  | "awaiting_signatures"
  | "signed"
  | "archived";
