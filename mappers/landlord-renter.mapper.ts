import type {
  LandlordRenterDto,
  LandlordRenterLeaseDto,
  LandlordRenterRegistrationStatus,
  LandlordRenterRemovalEligibilityDto,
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
    agreementId: dto.agreementId ?? null,
  };
}

function fallbackRegistrationStatus(
  dto: LandlordRenterDto,
): LandlordRenterRegistrationStatus {
  if (!dto.emailVerified) return "PENDING_MANUAL_ACTIVATION";
  return "ACTIVATED";
}

function fallbackRemovalEligibility(
  dto: LandlordRenterDto,
  registrationStatus: LandlordRenterRegistrationStatus,
): LandlordRenterRemovalEligibilityDto {
  const hasActive = dto.leases.some(
    (lease) => lease.status === "ACTIVE" || lease.status === "GRACE_PERIOD",
  );
  const hasPending = dto.leases.some((lease) => lease.status === "PENDING");
  const hasHistorical = dto.leases.some(
    (lease) =>
      lease.status === "INACTIVE" ||
      lease.status === "EXPIRED" ||
      lease.status === "TERMINATED",
  );

  if (hasActive) return { canRemove: false, canCancelRegistration: false, blockReason: "HAS_ACTIVE_LEASE" };
  if (hasPending) return { canRemove: false, canCancelRegistration: false, blockReason: "HAS_PENDING_LEASE" };
  if (hasHistorical) return { canRemove: false, canCancelRegistration: false, blockReason: "HAS_HISTORICAL_LEASE" };

  const isIncomplete =
    registrationStatus === "PENDING_INVITATION" ||
    registrationStatus === "PENDING_PASSWORD_SETUP" ||
    registrationStatus === "PENDING_MANUAL_ACTIVATION";

  if (isIncomplete) {
    const canCancel = dto.associationStatus === "ACTIVE" || registrationStatus === "PENDING_INVITATION";
    if (!canCancel) {
      return { canRemove: false, canCancelRegistration: false, blockReason: "NO_ACTIVE_ASSOCIATION" };
    }
    return {
      canRemove: false,
      canCancelRegistration: true,
      blockReason:
        registrationStatus === "PENDING_MANUAL_ACTIVATION"
          ? "UNACTIVATED_INVITATION"
          : registrationStatus === "PENDING_INVITATION"
            ? "HAS_PENDING_ONBOARDING"
            : "INCOMPLETE_REGISTRATION",
    };
  }

  if (dto.associationStatus !== "ACTIVE") {
    return { canRemove: false, canCancelRegistration: false, blockReason: "NO_ACTIVE_ASSOCIATION" };
  }
  return { canRemove: true, canCancelRegistration: false, blockReason: null };
}

function normalizeOptionalText(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function mapLandlordRenter(dto: LandlordRenterDto): LandlordRenterView {
  const registrationStatus = dto.registrationStatus ?? fallbackRegistrationStatus(dto);
  return {
    id: dto.id,
    name: dto.name,
    email: normalizeOptionalText(dto.email),
    phone: dto.phoneNumber ?? "",
    avatar: dto.image,
    emailVerified: dto.emailVerified,
    country: normalizeOptionalText(dto.country),
    city: normalizeOptionalText(dto.city),
    province: normalizeOptionalText(dto.province),
    district: normalizeOptionalText(dto.district),
    sector: normalizeOptionalText(dto.sector),
    cell: normalizeOptionalText(dto.cell),
    address: normalizeOptionalText(dto.address),
    createdAt: normalizeOptionalText(dto.createdAt),
    associatedAt: normalizeOptionalText(dto.associatedAt),
    registrationStatus,
    associationStatus: dto.associationStatus,
    leases: dto.leases.map(mapLandlordRenterLease),
    obligationStatus: dto.obligationStatus ?? {
      isRestricted: false,
      activeReportCount: 0,
      activeReports: [],
    },
    removalEligibility:
      dto.removalEligibility ?? fallbackRemovalEligibility(dto, registrationStatus),
  };
}

export function mapLandlordRentersPage(dto: LandlordRentersPageDto) {
  return {
    renters: dto.renters.map(mapLandlordRenter),
    pagination: dto.pagination,
  };
}
