import { useState } from "react";
import toast from "react-hot-toast";
import type { PropertyUnitDto } from "@/api/landlord-properties.api";
import {
  useRemoveLandlordPropertyUnit,
  useUpdateLandlordPropertyUnitAvailability,
} from "@/hooks/query/landlord-properties.hooks";

export function useUnitActions(propertyId: string) {
  const updateAvailability = useUpdateLandlordPropertyUnitAvailability();
  const removeUnit = useRemoveLandlordPropertyUnit();
  const [viewingUnit, setViewingUnit] = useState<PropertyUnitDto | null>(null);
  const [deletingUnit, setDeletingUnit] = useState<PropertyUnitDto | null>(null);

  async function handleTogglePublish(unit: PropertyUnitDto) {
    try {
      await updateAvailability.mutateAsync({
        propertyId,
        unitId: unit.id,
        input: { isPublished: !unit.isPublished },
      });
      toast.success(unit.isPublished ? "Unit unpublished." : "Unit published.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update unit publication.",
      );
    }
  }

  async function handleToggleActive(unit: PropertyUnitDto) {
    try {
      await updateAvailability.mutateAsync({
        propertyId,
        unitId: unit.id,
        input: { isActive: !unit.isActive },
      });
      toast.success(unit.isActive ? "Unit deactivated." : "Unit activated.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update unit status.",
      );
    }
  }

  async function confirmRemove() {
    if (!deletingUnit) return;
    try {
      await removeUnit.mutateAsync({ propertyId, unitId: deletingUnit.id });
      toast.success(`"${deletingUnit.displayName ?? "Unit"}" removed.`);
      setDeletingUnit(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not remove unit.",
      );
    }
  }

  return {
    updateAvailability,
    removeUnit,
    viewingUnit,
    setViewingUnit,
    deletingUnit,
    setDeletingUnit,
    handleTogglePublish,
    handleToggleActive,
    confirmRemove,
  };
}
