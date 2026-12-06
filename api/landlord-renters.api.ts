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

export interface LandlordRenterDto {
  id: string;
  name: string;
  phoneNumber: string | null;
  image: string | null;
  emailVerified: boolean;
  associationStatus: LandlordRenterAssociationStatus | null;
  leases: LandlordRenterLeaseDto[];
  obligationStatus?: LandlordRenterObligationStatusDto;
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
