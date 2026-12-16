import type {
  LandlordRenterAssociationStatus,
  LandlordRenterLeaseStatus,
  LandlordRenterObligationStatusDto,
  LandlordRenterRegistrationStatus,
  LandlordRenterRemovalEligibilityDto,
  RenterRemovalBlockReason,
} from "@/api/landlord-renters.api";

export type {
  LandlordRenterRegistrationStatus,
  LandlordRenterRemovalEligibilityDto,
  RenterRemovalBlockReason,
};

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
  agreementId: string | null;
}

export type LandlordRenterObligationStatus = LandlordRenterObligationStatusDto;

export interface LandlordRenterView {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  avatar: string | null;
  emailVerified: boolean;
  country: string | null;
  city: string | null;
  province: string | null;
  district: string | null;
  sector: string | null;
  cell: string | null;
  address: string | null;
  createdAt: string | null;
  associatedAt: string | null;
  registrationStatus: LandlordRenterRegistrationStatus;
  associationStatus: LandlordRenterAssociationStatus | null;
  leases: LandlordRenterLease[];
  obligationStatus: LandlordRenterObligationStatus;
  removalEligibility: LandlordRenterRemovalEligibilityDto;
}
