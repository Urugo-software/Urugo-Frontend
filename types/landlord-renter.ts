import type {
  LandlordRenterAssociationStatus,
  LandlordRenterLeaseStatus,
  LandlordRenterObligationStatusDto,
} from "@/api/landlord-renters.api";

export interface LandlordRenterLease {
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

export type LandlordRenterObligationStatus = LandlordRenterObligationStatusDto;

export interface LandlordRenterView {
  id: string;
  name: string;
  phone: string;
  avatar: string | null;
  emailVerified: boolean;
  associationStatus: LandlordRenterAssociationStatus | null;
  leases: LandlordRenterLease[];
  obligationStatus: LandlordRenterObligationStatus;
}
