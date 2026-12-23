import type { MutableRefObject } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import {
  useCreateLandlordProperty,
  useUpdateLandlordProperty,
  useUpdateLandlordPropertyStatus,
} from "@/hooks/query/landlord-properties.hooks";
import { listingStatusToAvailabilityStatus } from "@/mappers/landlord-property.mapper";
import { uploadPendingPropertyPhotos } from "@/services/landlord-properties.service";
import type {
  LandlordPropertyItem,
  LandlordServiceMode,
  ListingStatus,
} from "@/types/landlord";
import { PROPERTY_IMAGE_ERROR_KEYS } from "@/utils/property-image-validation";
import { buildPropertyPayload } from "./property-payload";
import { validatePropertyForm } from "./validate-property-form";
import type { PropertyFields, PropertyForm } from "./types";

interface UsePropertySubmitOptions {
  property?: LandlordPropertyItem;
  form: PropertyForm;
  initialListingStatus: ListingStatus;
  serviceMode: LandlordServiceMode;
  groups: Array<{ id: string }>;
  groupsLoading: boolean;
  groupsError: boolean;
  setGalleryError: (message: string | null) => void;
  setIsUploading: (value: boolean) => void;
  pendingDraftsRef?: MutableRefObject<{ amenity: string; expenseName: string }>;
}

export function usePropertySubmit({
  property,
  form,
  initialListingStatus,
  serviceMode,
  groups,
  groupsLoading,
  groupsError,
  setGalleryError,
  setIsUploading,
  pendingDraftsRef,
}: UsePropertySubmitOptions) {
  const t = useTranslations("landlord.properties.form");
  const tCost = useTranslations("landlord.properties.costResponsibilities");
  const tStatuses = useTranslations("landlord.properties.statuses");
  const tGallery = useTranslations("landlord.properties.gallery");
  const router = useRouter();
  const createPropertyMutation = useCreateLandlordProperty();
  const updatePropertyMutation = useUpdateLandlordProperty();
  const updateStatusMutation = useUpdateLandlordPropertyStatus();

  async function submit(values: PropertyFields) {
    const isNew = !property?.id;
    const hasUnits = property ? property.hasUnits : values.hasUnits;
    const isDifferentBuilding =
      hasUnits && values.unitListingMode === "DIFFERENT";
    const isSimilarBuilding = hasUnits && values.unitListingMode === "SIMILAR";
    setGalleryError(null);

    if (!isDifferentBuilding) {
      if (pendingDraftsRef?.current.amenity.trim()) {
        toast.error(t("customAmenityPendingDraft"));
        document.getElementById("custom-amenity-input")?.focus();
        return;
      }
      if (pendingDraftsRef?.current.expenseName.trim()) {
        toast.error(tCost("custom.pendingDraft"));
        document.getElementById("custom-expense-name-input")?.focus();
        return;
      }
    }

    const valid = validatePropertyForm({
      values,
      hasUnits,
      isNew,
      isDifferentBuilding,
      isSimilarBuilding,
      serviceMode,
      groups,
      groupsLoading,
      groupsError,
      messages: {
        unitInventoryRequired: t("unitInventoryRequired"),
        groupUnavailableError: t("groupUnavailableError"),
        photosRequired: tGallery("photosRequired"),
        similarBuildingImagesRequired: tGallery(
          "similarBuildingImagesRequired",
        ),
        differentBuildingCoverLimit: tGallery("differentBuildingCoverLimit"),
        galleryError: (code) => tGallery(PROPERTY_IMAGE_ERROR_KEYS[code]),
      },
      setError: form.setError,
      setGalleryError,
    });
    if (!valid) return;

    setIsUploading(true);
    try {
      const prepared = await uploadPendingPropertyPhotos(values.gallery);
      if (prepared.items !== values.gallery) {
        form.setValue("gallery", prepared.items, { shouldDirty: true });
      }

      const payload = buildPropertyPayload({
        values,
        property,
        hasUnits,
        isNew,
        isDifferentBuilding,
        isSimilarBuilding,
        serviceMode,
        prepared,
      });

      let saved = isNew
        ? await createPropertyMutation.mutateAsync(payload)
        : await updatePropertyMutation.mutateAsync({
            id: property!.id,
            input: payload,
          });

      // Different-building parents are private containers. Their units carry
      // the public publication state independently.
      const shouldApplyAvailability =
        !isDifferentBuilding &&
        (isNew || values.listingStatus !== initialListingStatus);
      const availabilityStatus =
        listingStatusToAvailabilityStatus[values.listingStatus];

      if (shouldApplyAvailability && availabilityStatus) {
        saved = await updateStatusMutation.mutateAsync({
          id: saved.id,
          status: availabilityStatus,
        });
      }

      const savedStatusLabel = saved.listingStatus
        ? tStatuses(saved.listingStatus)
        : "";
      toast.success(
        property
          ? t("toastUpdated", { name: saved.name })
          : t("toastSaved", {
              name: saved.name,
              status: savedStatusLabel,
            }),
      );
      router.push(
        `/landlord/properties/${encodeURIComponent(saved.id)}`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save property to backend.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  return { submit };
}
