import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import {
  useLandlordPropertyDetail,
  useLandlordPropertyGroups,
  useLandlordPropertyUnits,
  useRemoveLandlordProperty,
  useUpdateLandlordPropertyStatus,
} from "@/hooks/query/landlord-properties.hooks";
import { listingStatusToAvailabilityStatus } from "@/mappers/landlord-property.mapper";
import type { ListingStatus } from "@/types/landlord";
import { formatPropertyRent } from "@/utils/format";

export function usePropertyDetails(propertyId: string) {
  const t = useTranslations("landlord.properties.details");
  const tStatuses = useTranslations("landlord.properties.statuses");
  const router = useRouter();
  const serviceMode = useLandlordWorkspace((s) => s.serviceMode);
  const propertyQuery = useLandlordPropertyDetail(propertyId);
  const groupsQuery = useLandlordPropertyGroups("", serviceMode === "managed");
  const groups = groupsQuery.data?.groups ?? [];
  const updateStatusMutation = useUpdateLandlordPropertyStatus();
  const removePropertyMutation = useRemoveLandlordProperty();
  const property = propertyQuery.data;
  const unitsQuery = useLandlordPropertyUnits(
    propertyId,
    property?.hasUnits === true,
  );

  const [selectedImage, setSelectedImage] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const group = property?.groupId
    ? groups.find((item) => item.id === property.groupId)
    : undefined;
  const gallery =
    property?.gallery && property.gallery.length > 0
      ? property.gallery
      : property?.image
        ? [property.image]
        : [];
  const activeCover =
    selectedImage && gallery.includes(selectedImage)
      ? selectedImage
      : gallery[0];
  const listingStatus: ListingStatus = property?.listingStatus ?? "Published";
  const listingStatusLabel =
    listingStatus === "Rented" ? tStatuses("rentedBadge") : listingStatus;
  const rent = property ? formatPropertyRent(property) : undefined;
  const isLifecyclePending =
    updateStatusMutation.isPending || removePropertyMutation.isPending;

  async function setStatus(nextStatus: ListingStatus, message: string) {
    if (!property) return;
    const status = listingStatusToAvailabilityStatus[nextStatus];
    if (!status) return;

    try {
      await updateStatusMutation.mutateAsync({ id: property.id, status });
      toast.success(message);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("lifecycleUpdateError"),
      );
    }
  }

  async function handleConfirmDelete() {
    if (!property) return;
    try {
      await removePropertyMutation.mutateAsync(property.id);
      toast.success(t("toastDeleted", { name: property.name }));
      router.push("/landlord/properties");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : t("deletePropertyError"),
      );
    }
  }

  return {
    serviceMode,
    propertyQuery,
    property,
    unitsQuery,
    group,
    gallery,
    activeCover,
    listingStatus,
    listingStatusLabel,
    rent,
    isLifecyclePending,
    selectedImage,
    setSelectedImage,
    confirmDelete,
    setConfirmDelete,
    setStatus,
    handleConfirmDelete,
    removePropertyMutation,
  };
}
