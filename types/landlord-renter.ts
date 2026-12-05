import type {
  LandlordRenterAssociationStatus,
  LandlordRenterLeaseStatus,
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

export interface LandlordRenterView {
  id: string;
  name: string;
  phone: string;
  avatar: string | null;
  emailVerified: boolean;
  associationStatus: LandlordRenterAssociationStatus | null;
  leases: LandlordRenterLease[];
}
