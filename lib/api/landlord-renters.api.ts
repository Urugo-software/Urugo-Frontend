import api from "@/lib/axios";

export type LandlordRenterLeaseStatus =
  | "PENDING"
  | "ACTIVE"
  | "INACTIVE"
  | "EXPIRED"
  | "TERMINATED"
  | "GRACE_PERIOD";

export type LandlordRenterAssociationStatus = "ACTIVE" | "ENDED";

export interface LandlordRenterLeaseDto {
  id: string;
  propertyId: string;
  propertyTitle: string;
  unitId: string | null;
  unitName: string | null;
  startDate: string;
  endDate: string | null;
  monthlyRent: number;
  securityDeposit: number;
  status: LandlordRenterLeaseStatus;
  contractUrl: string | null;
  agreementId?: string | null;
}

export interface SanitizedActiveObligationDto {
  id: string;
  claimedAmount: number;
  periodStart: string;
  periodEnd: string;
  reportedAt: string;
  disputeExpiredUnresolved: boolean;
}

export interface LandlordRenterObligationStatusDto {
  isRestricted: boolean;
  activeReportCount: number;
  activeReports: SanitizedActiveObligationDto[];
}

export type LandlordRenterRegistrationStatus =
  | "PENDING_INVITATION"
  | "PENDING_PASSWORD_SETUP"
  | "PENDING_MANUAL_ACTIVATION"
  | "ACTIVATED"
  | "CANCELLED"
  | "EXPIRED";

export type RenterRemovalBlockReason =
  | "NO_ACTIVE_ASSOCIATION"
  | "INCOMPLETE_REGISTRATION"
  | "UNACTIVATED_INVITATION"
  | "HAS_ACTIVE_LEASE"
  | "HAS_PENDING_LEASE"
  | "HAS_HISTORICAL_LEASE"
  | "HAS_AGREEMENTS"
  | "HAS_OBLIGATION_REPORTS"
  | "HAS_PAYMENTS"
  | "HAS_PENDING_ONBOARDING";

export interface LandlordRenterRemovalEligibilityDto {
  canRemove: boolean;
  canCancelRegistration: boolean;
  blockReason: RenterRemovalBlockReason | null;
}

export interface LandlordRenterDto {
  id: string;
  name: string;
  email?: string | null;
  phoneNumber: string | null;
  image: string | null;
  emailVerified: boolean;
  country?: string | null;
  city?: string | null;
  province?: string | null;
  district?: string | null;
  sector?: string | null;
  cell?: string | null;
  address?: string | null;
  createdAt?: string | null;
  associatedAt?: string | null;
  registrationStatus?: LandlordRenterRegistrationStatus;
  associationStatus: LandlordRenterAssociationStatus | null;
  leases: LandlordRenterLeaseDto[];
  obligationStatus?: LandlordRenterObligationStatusDto;
  removalEligibility?: LandlordRenterRemovalEligibilityDto;
}

export interface LandlordRenterPaginationDto {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LandlordRentersPageDto {
  renters: LandlordRenterDto[];
  pagination: LandlordRenterPaginationDto;
}

export interface LandlordRenterListParams {
  page: number;
  limit: number;
  search?: string;
}

type ApiEnvelope<T> = { data: T };

const landlordBase = "/api/landlord";

async function unwrap<T>(
  request: Promise<{ data: ApiEnvelope<T> }>,
): Promise<T> {
  return (await request).data.data;
}

export function getLandlordRenters(params: LandlordRenterListParams) {
  return unwrap<LandlordRentersPageDto>(
    api.get(`${landlordBase}/renters`, { params }),
  );
}

export function getLandlordRenter(renterId: string) {
  return unwrap<LandlordRenterDto>(
    api.get(`${landlordBase}/renters/${encodeURIComponent(renterId)}`),
  );
}

export function cancelLandlordPendingRenterRegistration(renterId: string) {
  return unwrap<{ renterId: string; cancelled: true }>(
    api.post(`${landlordBase}/renters/${encodeURIComponent(renterId)}/cancel-registration`),
  );
}

export function removeLandlordRenter(renterId: string) {
  return unwrap<{ renterId: string; associationId: string; removed: true }>(
    api.delete(`${landlordBase}/renters/${encodeURIComponent(renterId)}`),
  );
}
