import type { PropertyUnitDto, UnitListingMode } from "@/api/landlord-properties.api";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import type { PropertyGalleryItem } from "@/utils/property-gallery";
import { UnitAmenitiesField } from "./UnitAmenitiesField";
import { UnitCapacityFields } from "./UnitCapacityFields";
import { UnitHighlightsField } from "./UnitHighlightsField";
import { UnitIdentityFields } from "./UnitIdentityFields";
import { UnitNameField } from "./UnitNameField";
import { UnitPhotosField } from "./UnitPhotosField";
import { UnitPricingFields } from "./UnitPricingFields";
import type { UnitDefaultToggle, UnitFieldChange, UnitFormState } from "./types";

interface UnitFormDialogProps {
  open: boolean;
  editingUnit: PropertyUnitDto | null;
  form: UnitFormState;
  unitListingMode: UnitListingMode | null;
  galleryError: string | null;
  isUploading: boolean;
  saving: boolean;
  onClose: () => void;
  onSave: () => void;
  onFieldChange: UnitFieldChange;
  onUseDefault: UnitDefaultToggle;
  onGalleryChange: (photos: PropertyGalleryItem[]) => void;
  onGalleryError: (message: string | null) => void;
  onOpenPreview: () => void;
}

export function UnitFormDialog({
  open,
  editingUnit,
  form,
  unitListingMode,
  galleryError,
  isUploading,
  saving,
  onClose,
  onSave,
  onFieldChange,
  onUseDefault,
  onGalleryChange,
  onGalleryError,
  onOpenPreview,
}: UnitFormDialogProps) {
  const isSimilar = unitListingMode === "SIMILAR";

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      maxWidthClassName="max-w-4xl"
      title={editingUnit ? `Edit ${editingUnit.displayName ?? "Unit"}` : "Add Unit"}
      description={
        editingUnit
          ? "Saving changes to published rental terms will unpublish the unit. Review the updated details, then publish it again when ready."
          : "Add a rentable unit and its rental terms to this building."
      }
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose} className="rounded-none">
            Cancel
          </Button>
          <Button type="button" disabled={saving} onClick={onSave} className="rounded-none">
            {saving ? "Saving…" : editingUnit ? "Save Changes" : "Create Unit"}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
          <UnitNameField form={form} onFieldChange={onFieldChange} />
          <UnitHighlightsField
            form={form}
            isSimilar={isSimilar}
            onFieldChange={onFieldChange}
            onUseDefault={onUseDefault}
          />
          <UnitIdentityFields
            form={form}
            isSimilar={isSimilar}
            onFieldChange={onFieldChange}
            onUseDefault={onUseDefault}
          />
          <UnitPricingFields
            form={form}
            isSimilar={isSimilar}
            onFieldChange={onFieldChange}
            onUseDefault={onUseDefault}
          />
          <UnitCapacityFields
            form={form}
            isSimilar={isSimilar}
            onFieldChange={onFieldChange}
            onUseDefault={onUseDefault}
          />
        </div>
        <UnitAmenitiesField
          form={form}
          isSimilar={isSimilar}
          onFieldChange={onFieldChange}
          onUseDefault={onUseDefault}
        />
        <UnitPhotosField
          form={form}
          unitListingMode={unitListingMode}
          galleryError={galleryError}
          isUploading={isUploading}
          onGalleryChange={onGalleryChange}
          onGalleryError={onGalleryError}
          onOpenPreview={onOpenPreview}
        />
      </div>
    </ModalDialog>
  );
}
