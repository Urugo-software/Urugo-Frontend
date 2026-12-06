import type {
  LandlordRenterDto,
  LandlordRenterLeaseDto,
  LandlordRentersPageDto,
} from "@/api/landlord-renters.api";
import type {
  LandlordRenterLease,
  LandlordRenterView,
} from "@/types/landlord-renter";

function mapLandlordRenterLease(
  dto: LandlordRenterLeaseDto,
): LandlordRenterLease {
  return {
    id: dto.id,
    propertyId: dto.propertyId,
    propertyTitle: dto.propertyTitle,
    unitId: dto.unitId,
    unitName: dto.unitName,
    startDate: dto.startDate,
    endDate: dto.endDate,
    monthlyRent: dto.monthlyRent,
    securityDeposit: dto.securityDeposit,
    status: dto.status,
    contractUrl: dto.contractUrl,
  };
}

export function mapLandlordRenter(dto: LandlordRenterDto): LandlordRenterView {
  return {
    id: dto.id,
    name: dto.name,
    phone: dto.phoneNumber ?? "",
    avatar: dto.image,
    emailVerified: dto.emailVerified,
    associationStatus: dto.associationStatus,
    leases: dto.leases.map(mapLandlordRenterLease),
    obligationStatus: dto.obligationStatus ?? {
      isRestricted: false,
      activeReportCount: 0,
      activeReports: [],
    },
  };
}

export function mapLandlordRentersPage(dto: LandlordRentersPageDto) {
  return {
    renters: dto.renters.map(mapLandlordRenter),
    pagination: dto.pagination,
  };
}
