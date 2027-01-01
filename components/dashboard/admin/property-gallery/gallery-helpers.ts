import type { ApiGalleryProperty } from "@/lib/api/admin-property-gallery.api";

export const MIN_GALLERY_REASON_LENGTH = 5;

export const GALLERY_DISTRICTS = [
  "BUGESERA",
  "BURERA",
  "GAKENKE",
  "GASABO",
  "GATSIBO",
  "GICUMBI",
  "GISAGARA",
  "HUYE",
  "KAMONYI",
  "KARONGI",
  "KAYONZA",
  "KICUKIRO",
  "KIREHE",
  "MUHANGA",
  "MUSANZE",
  "NGOMA",
  "NGORORERO",
  "NYABIHU",
  "NYAGATARE",
  "NYAMAGABE",
  "NYAMASHEKE",
  "NYANZA",
  "NYARUGENGE",
  "RUBAVU",
  "RUHANGO",
  "RULINDO",
  "RUSIZI",
  "RUTSIRO",
  "RWAMAGANA",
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

export function getMasonryAspectClass(propertyId: string): string {
  return MASONRY_ASPECTS[stableHash(propertyId) % MASONRY_ASPECTS.length]!;
}

/** Returns valid non-empty photo URLs from backend property_photos. */
export function getPropertyPhotos(photos: readonly string[] | null | undefined): string[] {
  if (!Array.isArray(photos)) return [];
  return photos
    .filter((src): src is string => typeof src === "string" && src.trim().length > 0)
    .map((src) => src.trim());
}

/** Formats backend district and province without inventing unsupported fields. */
export function formatGalleryLocation(
  property: Pick<ApiGalleryProperty, "district" | "province">,
): string {
  const parts = [property.district, property.province]
    .map((p) => (typeof p === "string" ? p.trim() : ""))
    .filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "—";
}

export function formatDistrictLabel(district: string): string {
  if (!district) return "";
  return district.charAt(0).toUpperCase() + district.slice(1).toLowerCase();
}

export function validateGalleryReason(raw: string): boolean {
  return raw.trim().length >= MIN_GALLERY_REASON_LENGTH;
}

/** Pure array reorder helper that preserves all other items' relative order. */
export function reorderIds(
  ids: string[],
  fromIndex: number,
  toIndex: number,
): string[] {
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

/** Checks that candidateIds contains every currently featured ID exactly once. */
export function isExactFeaturedIdSet(
  candidateIds: string[],
  currentFeaturedIds: string[],
): boolean {
  if (candidateIds.length === 0 || candidateIds.length !== currentFeaturedIds.length) {
    return false;
  }
  const currentSet = new Set(currentFeaturedIds);
  const seen = new Set<string>();
  for (const id of candidateIds) {
    if (!id.trim() || seen.has(id) || !currentSet.has(id)) return false;
    seen.add(id);
  }
  return seen.size === currentSet.size;
}
