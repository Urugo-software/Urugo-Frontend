import type { Dispatch, SetStateAction } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import type { PropertyUnitDto, UnitListingMode } from "@/api/landlord-properties.api";
import {
  useCreateLandlordPropertyUnit,
  useUpdateLandlordPropertyUnit,
} from "@/hooks/query/landlord-properties.hooks";
import { uploadPendingPropertyPhotos } from "@/services/landlord-properties.service";
import {
  PROPERTY_IMAGE_ERROR_KEYS,
  validatePropertyImageBatch,
} from "@/utils/property-image-validation";
import { buildUnitPayload } from "./unit-form-model";
import type { UnitFormState } from "./types";

interface UseUnitFormSubmitOptions {
  propertyId: string;
  unitListingMode: UnitListingMode | null;
  editingUnit: PropertyUnitDto | null;
  form: UnitFormState;
  setForm: Dispatch<SetStateAction<UnitFormState>>;
  setGalleryError: (message: string | null) => void;
  setIsUploading: (value: boolean) => void;
  isUploading: boolean;
  closeForm: () => void;
}

export function useUnitFormSubmit({
  propertyId,
  unitListingMode,
  editingUnit,
  form,
  setForm,
  setGalleryError,
  setIsUploading,
  isUploading,
  closeForm,
}: UseUnitFormSubmitOptions) {
  const createUnit = useCreateLandlordPropertyUnit();
  const updateUnit = useUpdateLandlordPropertyUnit();
  const tGallery = useTranslations("landlord.properties.gallery");
  const tUnits = useTranslations("landlord.properties.units");

  async function handleSaveUnit() {
    if (!form.displayName.trim()) {
      toast.error("Unit display name is required.");
      return;
    }
    setGalleryError(null);

    const managesUnitPhotos = unitListingMode === "DIFFERENT";
    const pendingFiles = (managesUnitPhotos ? form.photos : []).flatMap((item) =>
      item.file ? [item.file] : [],
    );
    const photoError = validatePropertyImageBatch(
      pendingFiles,
      managesUnitPhotos ? form.photos.length : 0,
    );
    if (photoError) {
      setGalleryError(tGallery(PROPERTY_IMAGE_ERROR_KEYS[photoError]));
      return;
    }
    if (managesUnitPhotos && form.photos.length === 0) {
      setGalleryError(tUnits("unitPhotoRequired"));
      return;
    }

    setIsUploading(true);
    try {
      const prepared = managesUnitPhotos
        ? await uploadPendingPropertyPhotos(form.photos)
        : { items: form.photos, photos: [], mediaTokens: [] };
      if (prepared.items !== form.photos) {
        setForm((current) => ({ ...current, photos: prepared.items }));
      }

      const payload = buildUnitPayload(form, {
        managesUnitPhotos,
        prepared,
        unitListingMode,
      });

      if (editingUnit) {
        await updateUnit.mutateAsync({
          propertyId,
          unitId: editingUnit.id,
          input: payload,
        });
        toast.success(`"${form.displayName.trim()}" updated.`);
      } else {
        await createUnit.mutateAsync({ propertyId, input: payload });
        toast.success(`"${form.displayName.trim()}" added.`);
      }
      closeForm();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save unit.");
    } finally {
      setIsUploading(false);
    }
  }

  const saving =
    isUploading || createUnit.isPending || updateUnit.isPending;

  return { handleSaveUnit, saving };
}
