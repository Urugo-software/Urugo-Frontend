import type { PropertyStatus, PropertyUnitDto, UnitListingMode } from "@/api/landlord-properties.api";

export interface UnitPublicationContext {
  listingMode: UnitListingMode;
  parentStatus: PropertyStatus;
  parentIsActive: boolean;
  parentPhotoCount: number;
}

export function getMissingUnitTerms(unit: PropertyUnitDto): string[] {
  const missing: string[] = [];
  if (!unit.displayName?.trim()) missing.push("displayName");
  if (typeof unit.monthlyRent !== "number" || unit.monthlyRent <= 0) missing.push("monthlyRent");
  if (typeof unit.securityDeposit !== "number" || unit.securityDeposit < 0) missing.push("securityDeposit");
  if (typeof unit.initialPaymentMonths !== "number" || unit.initialPaymentMonths < 1) missing.push("initialPaymentMonths");
  if (!unit.availableFrom) missing.push("availableFrom");
  if (typeof unit.bedrooms !== "number" || unit.bedrooms < 0) missing.push("bedrooms");
  if (typeof unit.bathrooms !== "number" || unit.bathrooms < 0) missing.push("bathrooms");
  return missing;
}

export function getUnitPublicationBlockers(
  unit: PropertyUnitDto,
  context: UnitPublicationContext,
): string[] {
  const blockers: string[] = [];
  if (!unit.isActive) blockers.push("inactive");
  if (getMissingUnitTerms(unit).length > 0) blockers.push("incompleteTerms");
  if (!context.parentIsActive) blockers.push("parentInactive");

  if (context.listingMode === "SIMILAR") {
    if (context.parentStatus !== "AVAILABLE") blockers.push("similarParentUnavailable");
    if (context.parentPhotoCount < 5 || context.parentPhotoCount > 10) blockers.push("sharedPhotos");
  } else {
    if (context.parentStatus !== "DRAFT" && context.parentStatus !== "AVAILABLE") {
      blockers.push("differentParentUnavailable");
    }
    if (unit.photos.length < 1 || unit.photos.length > 10) blockers.push("unitPhotos");
  }

  if ((unit.leases ?? []).some((lease) => ["PENDING", "ACTIVE", "GRACE_PERIOD"].includes(lease.status))) {
    blockers.push("reservingLease");
  }
  return blockers;
}

export function canPublishUnit(unit: PropertyUnitDto, context: UnitPublicationContext): boolean {
  return getUnitPublicationBlockers(unit, context).length === 0;
}
