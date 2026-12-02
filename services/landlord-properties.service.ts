import {
  createLandlordPropertyGroup,
  createLandlordProperty,
  deleteLandlordProperty,
  deleteLandlordPropertyGroup,
  getLandlordProperties,
  getLandlordProperty,
  getLandlordPropertyGroups,
  getLandlordPropertyGroup,
  renameLandlordPropertyGroup,
  assignLandlordPropertyGroup,
  updateLandlordProperty,
  updateLandlordPropertyAvailability,
  uploadLandlordPropertyPhotos,
  type PropertyListParams,
  type PropertyStatus,
} from "@/api/landlord-properties.api";
import {
  mapLandlordProperty,
  mapLandlordPropertyGroup,
} from "@/mappers/landlord-property.mapper";
import {
  galleryItemsToMediaTokens,
  galleryItemsToPhotoUrls,
  type PropertyGalleryItem,
} from "@/utils/property-gallery";

export const landlordPropertyKeys = {
  all: ["landlord-properties"] as const,
  list: (params: PropertyListParams) =>
    ["landlord-properties", "page", params] as const,
  collection: ["landlord-properties", "collection"] as const,
  details: ["landlord-property"] as const,
  units: ["landlord-property-units"] as const,
  detail: (id: string) => ["landlord-property", id] as const,
  groups: ["landlord-property-groups"] as const,
  groupDetails: ["landlord-property-group"] as const,
  group: (
    id: string,
    params: {
      page: number;
      limit: number;
      search?: string;
      status?: PropertyStatus;
    },
  ) => ["landlord-property-group", id, params] as const,
};

export async function listLandlordProperties(params: PropertyListParams = {}) {
  const result = await getLandlordProperties(params);
  return { ...result, properties: result.properties.map(mapLandlordProperty) };
}

export async function listAllLandlordProperties() {
  const firstPage = await getLandlordProperties({ page: 1, limit: 50 });
  const rest = await Promise.all(
    Array.from(
      { length: Math.max(0, firstPage.pagination.totalPages - 1) },
      (_, index) => getLandlordProperties({ page: index + 2, limit: 50 }),
    ),
  );
  return [firstPage, ...rest]
    .flatMap((page) => page.properties)
    .map(mapLandlordProperty);
}

export async function getLandlordPropertyForForm(id: string) {
  return mapLandlordProperty(await getLandlordProperty(id));
}

export async function listLandlordPropertyGroups(search = "") {
  const firstPage = await getLandlordPropertyGroups({
    page: 1,
    limit: 50,
    ...(search.trim() ? { search: search.trim() } : {}),
  });
  const rest = await Promise.all(
    Array.from(
      { length: Math.max(0, firstPage.pagination.totalPages - 1) },
      (_, index) =>
        getLandlordPropertyGroups({
          page: index + 2,
          limit: 50,
          ...(search.trim() ? { search: search.trim() } : {}),
        }),
    ),
  );
  return {
    ...firstPage,
    groups: [firstPage, ...rest]
      .flatMap((page) => page.groups)
      .map(mapLandlordPropertyGroup),
  };
}

export async function getLandlordPropertyGroupDetails(
  id: string,
  params: {
    page: number;
    limit: number;
    search?: string;
    status?: PropertyStatus;
  },
) {
  const result = await getLandlordPropertyGroup(id, params);
  return {
    ...result,
    group: mapLandlordPropertyGroup(result.group),
    items: result.items.map(mapLandlordProperty),
  };
}

export async function createPropertyGroup(name: string) {
  return mapLandlordPropertyGroup(await createLandlordPropertyGroup({ name }));
}

export async function renamePropertyGroup(id: string, name: string) {
  return mapLandlordPropertyGroup(
    await renameLandlordPropertyGroup(id, { name }),
  );
}

export const removePropertyGroup = deleteLandlordPropertyGroup;
export const setPropertyGroup = assignLandlordPropertyGroup;

export async function assignPropertiesToGroup(propertyIds: string[], groupId: string | null) {
  const results = await Promise.allSettled(
    propertyIds.map((propertyId) => assignLandlordPropertyGroup(propertyId, groupId)),
  );
  const completed = results.filter((result) => result.status === "fulfilled").length;
  const firstFailure = results.find((result) => result.status === "rejected");
  return {
    completed,
    failed: results.length - completed,
    error: firstFailure?.status === "rejected"
      ? firstFailure.reason instanceof Error ? firstFailure.reason.message : "Some assignments failed."
      : undefined,
  };
}

export const uploadPropertyPhotos = uploadLandlordPropertyPhotos;

export interface PreparedPropertyPhotos {
  items: PropertyGalleryItem[];
  photos: string[];
  mediaTokens: string[];
}

/**
 * Upload only the locally selected images (once), then return the final photo
 * URL list and the signed tokens for the newly uploaded assets.
 *
 * Existing retained URLs keep no token. Items that already uploaded keep their
 * token, so a retry after a property-write failure does not re-upload bytes.
 */
export async function uploadPendingPropertyPhotos(
  items: PropertyGalleryItem[],
): Promise<PreparedPropertyPhotos> {
  const pending = items.filter(
    (item): item is PropertyGalleryItem & { file: File } => Boolean(item.file),
  );

  if (pending.length === 0) {
    return {
      items,
      photos: galleryItemsToPhotoUrls(items),
      mediaTokens: galleryItemsToMediaTokens(items),
    };
  }

  const upload = await uploadLandlordPropertyPhotos(
    pending.map((item) => item.file),
  );

  if (!Array.isArray(upload.media) || upload.media.length !== pending.length) {
    throw new Error(
      "Photo upload did not return the expected media references. Please try again.",
    );
  }

  const uploadedByItemId = new Map(
    pending.map((item, index) => [item.id, upload.media[index]]),
  );

  const nextItems = items.map((item) => {
    const media = uploadedByItemId.get(item.id);
    if (!media) return item;

    const url = media.secureUrl?.trim() || media.url?.trim();
    if (!url || !media.token?.trim()) {
      throw new Error(
        "Photo upload returned an incomplete media reference. Please try again.",
      );
    }

    return {
      id: item.id,
      url,
      token: media.token,
    };
  });

  return {
    items: nextItems,
    photos: galleryItemsToPhotoUrls(nextItems),
    mediaTokens: galleryItemsToMediaTokens(nextItems),
  };
}

export async function createProperty(input: Record<string, unknown>) {
  return mapLandlordProperty(await createLandlordProperty(input));
}

export async function updateProperty(
  id: string,
  input: Record<string, unknown>,
) {
  return mapLandlordProperty(await updateLandlordProperty(id, input));
}

export async function updatePropertyStatus(id: string, status: string) {
  return mapLandlordProperty(
    await updateLandlordPropertyAvailability(id, { status }),
  );
}

export const removeLandlordProperty = deleteLandlordProperty;