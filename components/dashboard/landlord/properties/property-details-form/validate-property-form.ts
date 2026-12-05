import type { UseFormSetError } from "react-hook-form";
import type { LandlordServiceMode } from "@/types/landlord";
import {
  validatePropertyImageBatch,
  type PropertyImageErrorCode,
} from "@/utils/property-image-validation";
import type { PropertyFields } from "./types";

interface PropertyFormValidationMessages {
  unitInventoryRequired: string;
  groupUnavailableError: string;
  photosRequired: string;
  similarBuildingImagesRequired: string;
  differentBuildingCoverLimit: string;
  galleryError: (code: PropertyImageErrorCode) => string;
}

interface ValidatePropertyFormOptions {
  values: PropertyFields;
  hasUnits: boolean;
  isNew: boolean;
  isDifferentBuilding: boolean;
  isSimilarBuilding: boolean;
  serviceMode: LandlordServiceMode;
  groups: Array<{ id: string }>;
  groupsLoading: boolean;
  groupsError: boolean;
  messages: PropertyFormValidationMessages;
  setError: UseFormSetError<PropertyFields>;
  setGalleryError: (message: string | null) => void;
}

export function validatePropertyForm({
  values,
  hasUnits,
  isNew,
  isDifferentBuilding,
  isSimilarBuilding,
  serviceMode,
  groups,
  groupsLoading,
  groupsError,
  messages,
  setError,
  setGalleryError,
}: ValidatePropertyFormOptions): boolean {
  if (
    hasUnits &&
    (!values.unitListingMode ||
      !/^\d+$/.test(values.declaredUnitCount) ||
      Number(values.declaredUnitCount) < 1)
  ) {
    setError(
      "declaredUnitCount",
      { message: messages.unitInventoryRequired },
      { shouldFocus: true },
    );
    return false;
  }

  if (
    serviceMode === "managed" &&
    values.groupId &&
    (groupsLoading ||
      groupsError ||
      !groups.some((group) => group.id === values.groupId))
  ) {
    setError(
      "groupId",
      { message: messages.groupUnavailableError },
      { shouldFocus: true },
    );
    return false;
  }

  const pendingFiles = values.gallery.flatMap((item) =>
    item.file ? [item.file] : [],
  );
  const photoError = validatePropertyImageBatch(
    pendingFiles,
    values.gallery.length,
  );
  if (photoError) {
    setGalleryError(messages.galleryError(photoError));
    return false;
  }
  // New properties require a cover image. Existing zero-photo records remain
  // editable when the user is changing unrelated details.
  if (isNew && !isDifferentBuilding && values.gallery.length === 0) {
    setGalleryError(messages.photosRequired);
    return false;
  }
  if (isSimilarBuilding && values.gallery.length < 5) {
    setGalleryError(messages.similarBuildingImagesRequired);
    return false;
  }
  if (isDifferentBuilding && values.gallery.length > 1) {
    setGalleryError(messages.differentBuildingCoverLimit);
    return false;
  }

  return true;
}
