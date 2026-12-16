"use client";

import { DeleteUnitDialog } from "./property-units-panel/DeleteUnitDialog";
import { UnitDetailsDialog } from "./property-units-panel/UnitDetailsDialog";
import { UnitFormDialog } from "./property-units-panel/UnitFormDialog";
import { UnitPreviewDialog } from "./property-units-panel/UnitPreviewDialog";
import { UnitsList } from "./property-units-panel/UnitsList";
import { UnitsPanelHeader } from "./property-units-panel/UnitsPanelHeader";
import { useUnitActions } from "./property-units-panel/useUnitActions";
import { useUnitFormState } from "./property-units-panel/useUnitFormState";
import { useUnitFormSubmit } from "./property-units-panel/useUnitFormSubmit";
import type { PropertyUnitsPanelProps } from "./property-units-panel/types";

export function PropertyUnitsPanel({
  propertyId,
  serviceMode,
  parent,
  unitListingMode,
  parentStatus,
  parentIsActive,
  parentPhotoCount,
  units,
  isPending,
  isError,
}: PropertyUnitsPanelProps) {
  const formState = useUnitFormState(parent.defaults, unitListingMode);
  const submit = useUnitFormSubmit({
    propertyId,
    unitListingMode,
    editingUnit: formState.editingUnit,
    form: formState.form,
    setForm: formState.setForm,
    setGalleryError: formState.setGalleryError,
    setIsUploading: formState.setIsUploading,
    isUploading: formState.isUploading,
    closeForm: formState.closeForm,
  });
  const actions = useUnitActions(propertyId);
  const formOpen = formState.creating || Boolean(formState.editingUnit);

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs">
      <UnitsPanelHeader count={units.length} onAdd={formState.openCreate} />
      <UnitsList
        units={units}
        propertyId={propertyId}
        serviceMode={serviceMode}
        unitListingMode={unitListingMode}
        parentStatus={parentStatus}
        parentIsActive={parentIsActive}
        parentPhotoCount={parentPhotoCount}
        isPending={isPending}
        isError={isError}
        availabilityPending={actions.updateAvailability.isPending}
        onView={actions.setViewingUnit}
        onEdit={formState.openEdit}
        onTogglePublish={(unit) => void actions.handleTogglePublish(unit)}
        onToggleActive={(unit) => void actions.handleToggleActive(unit)}
        onDelete={actions.setDeletingUnit}
      />
      <UnitFormDialog
        open={formOpen}
        editingUnit={formState.editingUnit}
        form={formState.form}
        unitListingMode={unitListingMode}
        galleryError={formState.galleryError}
        isUploading={formState.isUploading}
        saving={submit.saving}
        onClose={formState.closeForm}
        onSave={() => void submit.handleSaveUnit()}
        onFieldChange={formState.setUnitField}
        onUseDefault={formState.setUseBuildingDefault}
        onGalleryChange={(photos) =>
          formState.setForm((current) => ({ ...current, photos }))
        }
        onGalleryError={formState.setGalleryError}
        onOpenPreview={() => formState.setShowPublicPreview(true)}
      />
      <UnitPreviewDialog
        open={formState.showPublicPreview && unitListingMode === "DIFFERENT"}
        form={formState.form}
        parent={parent}
        onClose={() => formState.setShowPublicPreview(false)}
      />
      <UnitDetailsDialog
        unit={actions.viewingUnit}
        propertyId={propertyId}
        serviceMode={serviceMode}
        onClose={() => actions.setViewingUnit(null)}
      />
      <DeleteUnitDialog
        unit={actions.deletingUnit}
        isPending={actions.removeUnit.isPending}
        onClose={() => actions.setDeletingUnit(null)}
        onConfirm={() => void actions.confirmRemove()}
      />
    </section>
  );
}
