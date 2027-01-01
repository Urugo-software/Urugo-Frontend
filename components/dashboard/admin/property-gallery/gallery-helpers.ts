import type { AdminPropertyRecord } from "@/types/admin";

const LOCAL_GALLERY_PHOTOS = [
  "/assets/home/prop1.jpg",
  "/assets/home/prop2.jpg",
  "/assets/home/prop3.jpg",
  "/assets/home/prop4.jpg",
  "/assets/home/prop5.jpg",
  "/assets/home/pc1.jpg",
  "/assets/home/pc2.jpg",
  "/assets/home/pc3.jpg",
  "/assets/home/im1.webp",
  "/assets/home/im2.webp",
  "/assets/home/im3.webp",
  "/assets/home/im4.webp",
] as const;

const MASONRY_ASPECTS = [
  "aspect-[4/3]",
  "aspect-[3/4]",
  "aspect-square",
  "aspect-[4/5]",
  "aspect-[16/10]",
] as const;

function stableHash(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Only verified, non-suspended, actively listed properties may be featured.
 * Rejected, pending, draft, suspended, unavailable, or archived listings are excluded.
 */
export function isPropertyEligibleToFeature(property: AdminPropertyRecord): boolean {
  if (property.isSuspended) return false;
  if (property.verification !== "Verified") return false;
  return property.listingStatus === "Published";
}

export function getEligibilityReasonKey(
  property: AdminPropertyRecord,
): "reasonSuspended" | "reasonUnverified" | "reasonNotListed" | null {
  if (property.isSuspended) return "reasonSuspended";
  if (property.verification !== "Verified") return "reasonUnverified";
  if (property.listingStatus !== "Published") return "reasonNotListed";
  return null;
}

/** Returns deterministic local preview photo paths for a property record. */
export function getPropertyGalleryPhotos(propertyId: string): string[] {
  const seed = stableHash(propertyId);
  const count = 3;
  const photos: string[] = [];
  for (let i = 0; i < count; i++) {
    photos.push(LOCAL_GALLERY_PHOTOS[(seed + i * 3) % LOCAL_GALLERY_PHOTOS.length]!);
  }
  return photos;
}

export function getMasonryAspectClass(propertyId: string): string {
  return MASONRY_ASPECTS[stableHash(propertyId) % MASONRY_ASPECTS.length]!;
}

/** Pure array reorder helper that preserves all other items' relative order. */
export function reorderIds(ids: string[], fromIndex: number, toIndex: number): string[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= ids.length ||
    toIndex >= ids.length
  ) {
    return ids;
  }
  const next = [...ids];
  const [moved] = next.splice(fromIndex, 1);
  if (moved === undefined) return ids;
  next.splice(toIndex, 0, moved);
  return next;
}
