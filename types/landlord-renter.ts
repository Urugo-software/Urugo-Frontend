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
  phone: string;
  avatar: string | null;
  emailVerified: boolean;
  registrationStatus: LandlordRenterRegistrationStatus;
  associationStatus: LandlordRenterAssociationStatus | null;
  leases: LandlordRenterLease[];
  obligationStatus: LandlordRenterObligationStatus;
  removalEligibility: LandlordRenterRemovalEligibilityDto;
}
