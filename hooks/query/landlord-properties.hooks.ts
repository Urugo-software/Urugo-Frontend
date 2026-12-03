import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createLandlordPropertyUnit,
  deleteLandlordPropertyUnit,
  getLandlordPropertyUnits,
  submitLandlordPropertyUnitReview,
  updateLandlordPropertyUnit,
  updateLandlordPropertyUnitAvailability,
} from "@/api/landlord-properties.api";
import {
  getLandlordPropertyForForm,
  getLandlordPropertyGroupDetails,
  landlordPropertyKeys,
  listLandlordProperties,
  listAllLandlordProperties,
  listLandlordPropertyGroups,
  assignPropertiesToGroup,
  createProperty,
  createPropertyGroup,
  removeLandlordProperty,
  removePropertyGroup,
  reorderPropertyGroups,
  renamePropertyGroup,
  updateProperty,
  updatePropertyStatus,
  uploadPropertyPhotos,
} from "@/services/landlord-properties.service";

function useInvalidateLandlordPropertyData() {
  const client = useQueryClient();
  return async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: landlordPropertyKeys.all }),
      client.invalidateQueries({ queryKey: landlordPropertyKeys.details }),
      client.invalidateQueries({ queryKey: landlordPropertyKeys.units }),
      client.invalidateQueries({ queryKey: landlordPropertyKeys.groups }),
      client.invalidateQueries({ queryKey: landlordPropertyKeys.groupDetails }),
    ]);
  };
}

export function useLandlordPropertyList(
  params: Parameters<typeof listLandlordProperties>[0] = {},
) {
  return useQuery({
    queryKey: landlordPropertyKeys.list(params),
    queryFn: () => listLandlordProperties(params),
  });
}

export function useLandlordPropertyDetail(id: string, enabled = true) {
  return useQuery({
    queryKey: landlordPropertyKeys.detail(id),
    queryFn: () => getLandlordPropertyForForm(id),
    enabled: Boolean(id) && enabled,
  });
}

export function useLandlordPropertyGroups(search = "", enabled = true) {
  return useQuery({
    queryKey: [...landlordPropertyKeys.groups, search.trim()],
    queryFn: () => listLandlordPropertyGroups(search),
    enabled,
  });
}

export function useLandlordPropertyCollection(enabled = true) {
  return useQuery({
    queryKey: landlordPropertyKeys.collection,
    queryFn: listAllLandlordProperties,
    enabled,
    staleTime: 30_000,
  });
}

export function useLandlordPropertyGroupDetail(
  id: string,
  enabled = true,
) {
  return useQuery({
    queryKey: landlordPropertyKeys.group(id),
    queryFn: () => getLandlordPropertyGroupDetails(id),
    enabled: Boolean(id) && enabled,
  });
}

export function useLandlordPropertyUnits(propertyId: string, enabled = true) {
  return useQuery({
    queryKey: [...landlordPropertyKeys.units, propertyId],
    queryFn: () => getLandlordPropertyUnits(propertyId),
    enabled: Boolean(propertyId) && enabled,
  });
}

export function useCreateLandlordProperty() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({ mutationFn: createProperty, onSuccess: invalidate });
}

export function useUpdateLandlordProperty() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Record<string, unknown> }) => updateProperty(id, input),
    onSuccess: invalidate,
  });
}

export function useUpdateLandlordPropertyStatus() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => updatePropertyStatus(id, status),
    onSuccess: invalidate,
  });
}

export function useRemoveLandlordProperty() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({ mutationFn: removeLandlordProperty, onSuccess: invalidate });
}

export function useUploadLandlordPropertyPhotos() {
  return useMutation({ mutationFn: uploadPropertyPhotos });
}

export function useCreateLandlordPropertyGroup() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({ mutationFn: createPropertyGroup, onSuccess: invalidate });
}

export function useRenameLandlordPropertyGroup() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Parameters<typeof renamePropertyGroup>[1] }) => renamePropertyGroup(id, input),
    onSuccess: invalidate,
  });
}

export function useReorderLandlordPropertyGroups() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({ mutationFn: reorderPropertyGroups, onSuccess: invalidate });
}

export function useRemoveLandlordPropertyGroup() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({ mutationFn: removePropertyGroup, onSuccess: invalidate });
}

export function useAssignLandlordPropertyGroup() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({
    mutationFn: ({ propertyIds, groupId }: { propertyIds: string[]; groupId: string | null }) => assignPropertiesToGroup(propertyIds, groupId),
    onSuccess: invalidate,
  });
}

export function useCreateLandlordPropertyUnit() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({
    mutationFn: ({ propertyId, input }: { propertyId: string; input: Record<string, unknown> }) =>
      createLandlordPropertyUnit(propertyId, input),
    onSuccess: invalidate,
  });
}

export function useUpdateLandlordPropertyUnit() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({
    mutationFn: ({ propertyId, unitId, input }: { propertyId: string; unitId: string; input: Record<string, unknown> }) =>
      updateLandlordPropertyUnit(propertyId, unitId, input),
    onSuccess: invalidate,
  });
}

export function useUpdateLandlordPropertyUnitAvailability() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({
    mutationFn: ({
      propertyId,
      unitId,
      input,
    }: {
      propertyId: string;
      unitId: string;
      input: { isActive?: boolean; isPublished?: boolean };
    }) => updateLandlordPropertyUnitAvailability(propertyId, unitId, input),
    onSuccess: invalidate,
  });
}

export function useRemoveLandlordPropertyUnit() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({
    mutationFn: ({ propertyId, unitId }: { propertyId: string; unitId: string }) =>
      deleteLandlordPropertyUnit(propertyId, unitId),
    onSuccess: invalidate,
  });
}

export function useSubmitLandlordPropertyUnitReview() {
  const invalidate = useInvalidateLandlordPropertyData();
  return useMutation({
    mutationFn: ({ propertyId, unitId }: { propertyId: string; unitId: string }) =>
      submitLandlordPropertyUnitReview(propertyId, unitId),
    onSuccess: invalidate,
  });
}
