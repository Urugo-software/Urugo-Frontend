import api, { AxiosErrorHandler } from "@/lib/axios";

export interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export type PropertyStatus =
  | "DRAFT"
  | "PENDING_APPROVAL"
  | "REJECTED"
  | "AVAILABLE"
  | "RESERVED"
  | "OCCUPIED"
  | "MAINTENANCE"
  | "OFF_MARKET";

export type PropertyMode = "STANDALONE" | "MULTI_UNIT";
export type UnitListingMode = "SIMILAR" | "DIFFERENT";

export interface PropertyDto {
  id: string;
  title: string;
  address: string;
  city: string;
  province: string;
  district: string;
  sector?: string | null;
  mode?: PropertyMode | null;
  unitListingMode?: UnitListingMode | null;
  declaredUnitCount?: number | null;
  highlights?: string[];
  bedrooms: number | null;
  bathrooms: number | null;
  monthlyRent: number | null;
  securityDeposit?: number | null;
  availableFrom?: string | null;
  initialPaymentMonths?: number | null;
  property_type: "HOUSE" | "APARTMENT" | "COMMERCIAL" | "STUDIO" | "ROOM";
  status: PropertyStatus;
  isActive: boolean;
  property_photos: string[];
  mediaAssets?: Array<{ id: string; secureUrl: string; position: number }>;
  amenities: string[];
  description?: string | null;
  groupId?: string | null;
  group?: { id: string; name: string } | null;
  _count?: { units: number };
  createdAt: string;
  updatedAt: string;
}

export interface PropertyUnitTermsReviewDto {
  id: string;
  termsRevision: number;
  attempt: number;
  decision: "PENDING" | "APPROVED" | "REJECTED";
  submittedAt: string;
  reviewedAt?: string | null;
  decisionReason?: string | null;
}

export interface PropertyUnitDto {
  id: string;
  propertyId: string;
  displayName: string | null;
  unitType?: string | null;
  floor?: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  monthlyRent: number | null;
  securityDeposit?: number | null;
  initialPaymentMonths?: number | null;
  availableFrom?: string | null;
  photos: string[];
  amenities: string[];
  description?: string | null;
  highlights?: string[];
  isActive: boolean;
  isPublished: boolean;
  publishedAt?: string | null;
  termsRevision: number;
  approvedTermsRevision?: number | null;
  approvedTermsReviewAttempt?: number | null;
  termsReviews?: PropertyUnitTermsReviewDto[];
  leases?: Array<{ id: string; status: string }>;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyListDto {
  properties: PropertyDto[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
}

export interface PropertyGroupDto {
  id: string;
  name: string;
  location?: string | null;
  coverImage?: string | null;
  sortOrder?: number;
  totalProperties?: number;
  availableProperties?: number;
  occupiedProperties?: number;
  _count?: { properties: number };
  createdAt?: string;
  updatedAt?: string;
}

export interface PropertyGroupsDto {
  groups: PropertyGroupDto[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
}

export interface PropertyGroupDetailDto {
  group: PropertyGroupDto;
  items: PropertyDto[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PropertyListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: PropertyDto["status"];
  property_type?: PropertyDto["property_type"];
  groupId?: string | "ungrouped";
  sortBy?: "createdAt" | "title" | "monthlyRent";
  sortOrder?: "asc" | "desc";
}

/** Verified Cloudinary reference returned by the landlord upload endpoint. */
export interface PropertyPhotoMediaDto {
  url: string;
  secureUrl: string;
  publicId: string;
  resourceType: string;
  deliveryType?: string | null;
  format?: string | null;
  byteSize?: number | null;
  width?: number | null;
  height?: number | null;
  /** Signed reference passed back to create/update as `property_media`. */
  token: string;
}

export interface PropertyPhotoUploadDto {
  urls: string[];
  count: number;
  media: PropertyPhotoMediaDto[];
}

const landlordBase = "/api/landlord";

async function unwrap<T>(request: Promise<{ data: ApiEnvelope<T> }>): Promise<T> {
  try {
    return (await request).data.data;
  } catch (error) {
    AxiosErrorHandler(error);
    throw error;
  }
}

export const getLandlordProperties = (params: PropertyListParams = {}) =>
  unwrap<PropertyListDto>(api.get(`${landlordBase}/properties`, { params }));

export const getLandlordProperty = (id: string) =>
  unwrap<PropertyDto>(api.get(`${landlordBase}/properties/${encodeURIComponent(id)}`));

export const createLandlordProperty = (input: Record<string, unknown>) =>
  unwrap<PropertyDto>(api.post(`${landlordBase}/properties`, input));

export const updateLandlordProperty = (id: string, input: Record<string, unknown>) =>
  unwrap<PropertyDto>(api.patch(`${landlordBase}/properties/${encodeURIComponent(id)}`, input));

export const deleteLandlordProperty = (id: string) =>
  unwrap<unknown>(api.delete(`${landlordBase}/properties/${encodeURIComponent(id)}`));

export const updateLandlordPropertyAvailability = (id: string, input: { status?: string; isActive?: boolean }) =>
  unwrap<PropertyDto>(api.patch(`${landlordBase}/properties/${encodeURIComponent(id)}/availability`, input));

export const getLandlordPropertyUnits = (propertyId: string) =>
  unwrap<PropertyUnitDto[]>(api.get(`${landlordBase}/properties/${encodeURIComponent(propertyId)}/units`));

export const createLandlordPropertyUnit = (propertyId: string, input: Record<string, unknown>) =>
  unwrap<PropertyUnitDto>(api.post(`${landlordBase}/properties/${encodeURIComponent(propertyId)}/units`, input));

export const updateLandlordPropertyUnit = (propertyId: string, unitId: string, input: Record<string, unknown>) =>
  unwrap<PropertyUnitDto>(api.patch(`${landlordBase}/properties/${encodeURIComponent(propertyId)}/units/${encodeURIComponent(unitId)}`, input));

export const updateLandlordPropertyUnitAvailability = (
  propertyId: string,
  unitId: string,
  input: { isActive?: boolean; isPublished?: boolean },
) =>
  unwrap<PropertyUnitDto>(
    api.patch(
      `${landlordBase}/properties/${encodeURIComponent(propertyId)}/units/${encodeURIComponent(unitId)}/availability`,
      input,
    ),
  );

export const deleteLandlordPropertyUnit = (propertyId: string, unitId: string) =>
  unwrap<unknown>(api.delete(`${landlordBase}/properties/${encodeURIComponent(propertyId)}/units/${encodeURIComponent(unitId)}`));

export const submitLandlordPropertyUnitReview = (propertyId: string, unitId: string) =>
  unwrap<PropertyUnitDto>(
    api.post(`${landlordBase}/properties/${encodeURIComponent(propertyId)}/units/${encodeURIComponent(unitId)}/submit-review`),
  );

export const uploadLandlordPropertyPhotos = async (files: File[]) => {
  const formData = new FormData();
  files.forEach((file) => formData.append("property_photos", file));
  // Do not set Content-Type manually: the browser must add the multipart
  // boundary for the FormData request.
  return unwrap<PropertyPhotoUploadDto>(
    api.post(`${landlordBase}/properties/upload-photos`, formData),
  );
};

export const getLandlordPropertyGroups = (params: { page?: number; limit?: number; search?: string } = {}) =>
  unwrap<PropertyGroupsDto>(api.get(`${landlordBase}/property-groups`, { params }));

export const getLandlordPropertyGroup = (id: string, params: { page?: number; limit?: number; search?: string; status?: PropertyStatus } = {}) =>
  unwrap<PropertyGroupDetailDto>(api.get(`${landlordBase}/property-groups/${encodeURIComponent(id)}`, { params }));

export interface PropertyGroupUpdateInput {
  name?: string;
  location?: string | null;
  coverImage?: string | null;
}

export const createLandlordPropertyGroup = (input: { name: string; location?: string | null }) =>
  unwrap<PropertyGroupDto>(api.post(`${landlordBase}/property-groups`, input));

export const renameLandlordPropertyGroup = (id: string, input: PropertyGroupUpdateInput) =>
  unwrap<PropertyGroupDto>(api.patch(`${landlordBase}/property-groups/${encodeURIComponent(id)}`, input));

export const reorderLandlordPropertyGroups = (groupIds: string[]) =>
  unwrap<{ groupIds: string[] }>(api.patch(`${landlordBase}/property-groups/order`, { groupIds }));

export const deleteLandlordPropertyGroup = (id: string) =>
  unwrap<unknown>(api.delete(`${landlordBase}/property-groups/${encodeURIComponent(id)}`));

export const assignLandlordPropertyGroup = (propertyId: string, groupId: string | null) =>
  unwrap<{ propertyId: string; groupId: string | null }>(api.patch(
    `${landlordBase}/properties/${encodeURIComponent(propertyId)}/group`,
    { groupId },
  ));

export const assignLandlordPropertiesToGroup = (
  propertyIds: string[],
  groupId: string | null,
) =>
  unwrap<{ propertyIds: string[]; groupId: string | null; updatedCount: number }>(
    api.patch(`${landlordBase}/property-groups/members/bulk`, {
      propertyIds,
      groupId,
    }),
  );
