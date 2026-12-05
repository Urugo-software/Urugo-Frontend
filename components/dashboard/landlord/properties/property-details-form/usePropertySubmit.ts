import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { useLandlordProperties } from "@/store/landlord-properties.store";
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
import { buildLocalProperty } from "./local-property";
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
}: UsePropertySubmitOptions) {
  const t = useTranslations("landlord.properties.form");
  const tStatuses = useTranslations("landlord.properties.statuses");
  const tGallery = useTranslations("landlord.properties.gallery");
  const router = useRouter();
  const saveProperty = useLandlordProperties((state) => state.saveProperty);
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

      const localProperty = saveProperty(
        buildLocalProperty(saved, values, prepared, { hasUnits, serviceMode }),
        saved.id,
        { createIfMissing: true },
      );

      if (!localProperty) {
        form.setError(
          "groupId",
          { message: t("groupUnavailableError") },
          { shouldFocus: true },
        );
        return;
      }

      const savedStatusLabel = localProperty.listingStatus
        ? tStatuses(localProperty.listingStatus)
        : "";
      toast.success(
        property
          ? t("toastUpdated", { name: localProperty.name })
          : t("toastSaved", {
              name: localProperty.name,
              status: savedStatusLabel,
            }),
      );
      router.push(
        `/landlord/properties/${encodeURIComponent(localProperty.id)}`,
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
