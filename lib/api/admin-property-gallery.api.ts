import api from "@/lib/axios";

export type GalleryFeaturedFilter = "all" | "featured" | "not_featured";

export interface ApiGalleryLandlord {
  id: string;
  name: string | null;
}

export interface ApiGalleryProperty {
  id: string;
  title: string;
  propety_number: string | null;
  property_photos: string[];
  district: string | null;
  province: string | null;
  status: string;
  moderationStatus: string;
  isActive: boolean;
  isFeatured: boolean;
  featuredOrder: number | null;
  featuredAt: string | null;
  featuredUntil: string | null;
  landlord: ApiGalleryLandlord | null;
  eligibleToFeature: boolean;
}

export interface ApiGalleryPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiGalleryListResponse {
  items: ApiGalleryProperty[];
  pagination: ApiGalleryPagination;
}

export interface AdminGalleryQueryParams {
  search?: string;
  featured?: GalleryFeaturedFilter;
  district?: string;
  page?: number;
  limit?: number;
}

export interface SetPropertyFeaturedPayload {
  isFeatured: boolean;
  featuredUntil?: string | null;
  reason: string;
}

export interface ReorderFeaturedPayload {
  propertyIds: string[];
  reason: string;
}

export const adminPropertyGalleryApi = {
  async list(params: AdminGalleryQueryParams = {}): Promise<ApiGalleryListResponse> {
    const query: Record<string, string | number> = {};
    if (params.search?.trim()) query.search = params.search.trim();
    if (params.featured) query.featured = params.featured;
    if (params.district?.trim()) query.district = params.district.trim();
    if (params.page !== undefined) query.page = params.page;
    if (params.limit !== undefined) query.limit = params.limit;

    const res = await api.get<{ data: ApiGalleryListResponse }>(
      "/api/admin/property-gallery",
      { params: Object.keys(query).length > 0 ? query : undefined },
    );
    return res.data.data;
  },

  async setFeatured(
    propertyId: string,
    payload: SetPropertyFeaturedPayload,
  ): Promise<{
    id: string;
    isFeatured: boolean;
    featuredOrder: number | null;
    featuredAt?: string | null;
    featuredUntil?: string | null;
  }> {
    const res = await api.patch<{
      data: {
        id: string;
        isFeatured: boolean;
        featuredOrder: number | null;
        featuredAt?: string | null;
        featuredUntil?: string | null;
      };
    }>(
      `/api/admin/property-gallery/${encodeURIComponent(propertyId)}/featured`,
      payload,
    );
    return res.data.data;
  },

  async reorderFeatured(
    payload: ReorderFeaturedPayload,
  ): Promise<{ propertyIds: string[] }> {
    const res = await api.put<{ data: { propertyIds: string[] } }>(
      "/api/admin/property-gallery/featured-order",
      payload,
    );
    return res.data.data;
  },
};
