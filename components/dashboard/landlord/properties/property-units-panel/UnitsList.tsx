import type {
  PropertyStatus,
  PropertyUnitDto,
  UnitListingMode,
} from "@/api/landlord-properties.api";
import type { LandlordServiceMode } from "@/types/landlord";
import { UnitListItem } from "./UnitListItem";

interface UnitsListProps {
  units: PropertyUnitDto[];
  propertyId: string;
  serviceMode: LandlordServiceMode;
  unitListingMode: UnitListingMode | null;
  parentStatus: PropertyStatus;
  parentIsActive: boolean;
  parentPhotoCount: number;
  isPending: boolean;
  isError: boolean;
  availabilityPending: boolean;
  onView: (unit: PropertyUnitDto) => void;
  onEdit: (unit: PropertyUnitDto) => void;
  onTogglePublish: (unit: PropertyUnitDto) => void;
  onToggleActive: (unit: PropertyUnitDto) => void;
  onDelete: (unit: PropertyUnitDto) => void;
}

export function UnitsList({
  units,
  propertyId,
  serviceMode,
  unitListingMode,
  parentStatus,
  parentIsActive,
  parentPhotoCount,
  isPending,
  isError,
  availabilityPending,
  onView,
  onEdit,
  onTogglePublish,
  onToggleActive,
  onDelete,
}: UnitsListProps) {
  if (isPending) {
    return (
      <p className="text-sm text-body" role="status">
        Loading units…
      </p>
    );
  }

  if (isError) {
    return (
      <p role="alert" className="text-sm text-rose-700">
        Could not load units.
      </p>
    );
  }

  if (units.length === 0) {
    return (
      <p className="border border-dashed border-line bg-surface/40 p-4 text-sm text-body">
        No units added yet. Click <strong>Add Unit</strong> to create the first
        rentable unit in this building.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line">
      {units.map((unit) => (
        <UnitListItem
          key={unit.id}
          unit={unit}
          propertyId={propertyId}
          serviceMode={serviceMode}
          unitListingMode={unitListingMode}
          parentStatus={parentStatus}
          parentIsActive={parentIsActive}
          parentPhotoCount={parentPhotoCount}
          availabilityPending={availabilityPending}
          onView={() => onView(unit)}
          onEdit={() => onEdit(unit)}
          onTogglePublish={() => onTogglePublish(unit)}
          onToggleActive={() => onToggleActive(unit)}
          onDelete={() => onDelete(unit)}
        />
      ))}
    </ul>
  );
}
