import {
  fetchPublicListingPageById,
  fetchPublicPropertyPageById,
  fetchRelatedPublicProperties,
} from "@/api/property.api";
import {
  toPropertyDetailsModel,
  toPropertyMetadata,
  toRelatedPublicProperty,
  toPublicPropertyDto,
} from "@/mappers/public-property.mapper";

export async function getPublicPropertyMetadata(propertyId: string, listingType?: "STANDALONE_PROPERTY" | "SIMILAR_BUILDING" | "UNIT") {
  const listing = listingType ? await fetchPublicListingPageById(listingType, propertyId) : null;
  const property = listing ? toPublicPropertyDto(listing) : await fetchPublicPropertyPageById(propertyId);
  return property ? toPropertyMetadata(property) : null;
}
export async function getPublicPropertyPageData(propertyId: string, listingType?: "STANDALONE_PROPERTY" | "SIMILAR_BUILDING" | "UNIT") {
  const listing = listingType ? await fetchPublicListingPageById(listingType, propertyId) : null;
  const backendProperty = listing ? toPublicPropertyDto(listing) : await fetchPublicPropertyPageById(propertyId);
  if (!backendProperty) return null;

  const relatedProperties = await fetchRelatedPublicProperties(
    backendProperty.district,
  );

  return {
    property: toPropertyDetailsModel(backendProperty),
    relatedProperties: relatedProperties
      .filter((item) => item.id !== backendProperty.id)
      .slice(0, 3)
      .map(toRelatedPublicProperty),
  };
}
