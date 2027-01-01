"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminPropertyGalleryApi,
  type AdminGalleryQueryParams,
  type ReorderFeaturedPayload,
  type SetPropertyFeaturedPayload,
} from "@/lib/api/admin-property-gallery.api";

export const propertyGalleryKeys = {
  all: ["admin-property-gallery"] as const,
  list: (params: AdminGalleryQueryParams) =>
    [...propertyGalleryKeys.all, "list", params] as const,
  featuredAll: () => [...propertyGalleryKeys.all, "featured-all"] as const,
};

export function useAdminPropertyGallery(
  params: AdminGalleryQueryParams,
  enabled = true,
) {
  return useQuery({
    queryKey: propertyGalleryKeys.list(params),
    queryFn: () => adminPropertyGalleryApi.list(params),
    enabled,
  });
}

/** Separate query fetching all featured properties for exact-set reordering. */
export function useAdminFeaturedGallery(enabled = true) {
  return useQuery({
    queryKey: propertyGalleryKeys.featuredAll(),
    queryFn: () =>
      adminPropertyGalleryApi.list({
        featured: "featured",
        limit: 60,
        page: 1,
      }),
    enabled,
  });
}

export function useSetPropertyFeatured() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      propertyId,
      payload,
    }: {
      propertyId: string;
      payload: SetPropertyFeaturedPayload;
    }) => adminPropertyGalleryApi.setFeatured(propertyId, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: propertyGalleryKeys.all });
    },
  });
}

export function useReorderFeaturedProperties() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ReorderFeaturedPayload) =>
      adminPropertyGalleryApi.reorderFeatured(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: propertyGalleryKeys.all });
    },
  });
}
