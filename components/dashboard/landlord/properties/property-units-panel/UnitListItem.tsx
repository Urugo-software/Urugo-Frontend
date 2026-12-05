import type {
  PropertyStatus,
  PropertyUnitDto,
  UnitListingMode,
} from "@/api/landlord-properties.api";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { LandlordServiceMode } from "@/types/landlord";
import {
  canPublishUnit,
  getMissingUnitTerms,
  getUnitPublicationBlockers,
} from "@/utils/property-unit-publication";
import { UnitMetaLine } from "./UnitMetaLine";
import { UnitPublicationStatus } from "./UnitPublicationStatus";
import { UnitRowActions } from "./UnitRowActions";

interface UnitListItemProps {
  unit: PropertyUnitDto;
  propertyId: string;
  serviceMode: LandlordServiceMode;
  unitListingMode: UnitListingMode | null;
  parentStatus: PropertyStatus;
  parentIsActive: boolean;
  parentPhotoCount: number;
  availabilityPending: boolean;
  onView: () => void;
  onEdit: () => void;
  onTogglePublish: () => void;
  onToggleActive: () => void;
  onDelete: () => void;
}

export function UnitListItem({
  unit,
  propertyId,
  serviceMode,
  unitListingMode,
  parentStatus,
  parentIsActive,
  parentPhotoCount,
  availabilityPending,
  onView,
  onEdit,
  onTogglePublish,
  onToggleActive,
  onDelete,
}: UnitListItemProps) {
  const hasReservingLease = (unit.leases?.length ?? 0) > 0;
  const missingTerms = getMissingUnitTerms(unit);
  const publicationBlockers = unitListingMode
    ? getUnitPublicationBlockers(unit, {
        listingMode: unitListingMode,
        parentStatus,
        parentIsActive,
        parentPhotoCount,
      })
    : ["parentInactive"];
  const publicationContext = unitListingMode
    ? {
        listingMode: unitListingMode,
        parentStatus,
        parentIsActive,
        parentPhotoCount,
      }
    : null;
  const canPublish = publicationContext
    ? canPublishUnit(unit, publicationContext)
    : false;
  const nonTermBlockers = publicationBlockers.filter(
    (reason) => reason !== "incompleteTerms",
  );

  return (
    <li className="space-y-3 py-4 first:pt-1 last:pb-1">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-ink">
              {unit.displayName ?? "Unnamed Unit"}
            </span>
            <StatusBadge
              tone={unit.isPublished ? "success" : "neutral"}
              label={unit.isPublished ? "Published" : "Unpublished"}
            />
            {!unit.isActive && <StatusBadge tone="warning" label="Inactive" />}
            {hasReservingLease && (
              <StatusBadge tone="info" label="Reserved / Leased" />
            )}
          </div>
          <UnitMetaLine unit={unit} />
          <UnitPublicationStatus
            unit={unit}
            missingTerms={missingTerms}
            nonTermBlockers={nonTermBlockers}
            publicationBlockers={publicationBlockers}
          />
        </div>

        <UnitRowActions
          unit={unit}
          propertyId={propertyId}
          serviceMode={serviceMode}
          canPublish={canPublish}
          availabilityPending={availabilityPending}
          onView={onView}
          onEdit={onEdit}
          onTogglePublish={onTogglePublish}
          onToggleActive={onToggleActive}
          onDelete={onDelete}
        />
      </div>
    </li>
  );
}
