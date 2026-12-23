export const MAX_PROPERTY_AMENITIES = 30;
export const MAX_AMENITY_LENGTH = 60;

export const MAX_CUSTOM_COST_EXPENSES = 20;
export const MAX_COST_EXPENSE_NAME_LENGTH = 60;

export const PREDEFINED_AMENITY_VALUES = [
  "Parking",
  "WiFi",
  "24/7 Security",
  "Water Tank",
  "Garden",
  "Furnished",
  "Solar Heater",
  "Gated Compound",
] as const;

const RESERVED_EXPENSE_NAMES = new Set<string>([
  "water",
  "electricity",
  "wifi",
  "wi-fi",
  "wifi / internet",
  "wi-fi / internet",
  "internet",
  "security",
  "compound security",
  "garbage collection",
  "waste collection",
  "parking",
  "compound maintenance",
]);

export function normalizeLabel(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function amenityCanonicalKey(raw: string): string {
  const normalized = normalizeLabel(raw).toLowerCase();
  return normalized === "wi-fi" ? "wifi" : normalized;
}

export function isPredefinedAmenity(name: string): boolean {
  const key = amenityCanonicalKey(name);
  return PREDEFINED_AMENITY_VALUES.some((item) => amenityCanonicalKey(item) === key);
}

/** Returns the canonical predefined label (e.g. "Wi-Fi" -> "WiFi") or the normalized custom label. */
export function canonicalAmenityDisplayValue(raw: string): string {
  const key = amenityCanonicalKey(raw);
  const predefined = PREDEFINED_AMENITY_VALUES.find((item) => amenityCanonicalKey(item) === key);
  return predefined ?? normalizeLabel(raw);
}

/** Deduplicates an amenity array canonically while normalizing legacy predefined aliases. */
export function canonicalizeAmenityList(items: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of items) {
    const normalized = normalizeLabel(item);
    if (!normalized) continue;
    const key = amenityCanonicalKey(normalized);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(canonicalAmenityDisplayValue(normalized));
  }
  return result;
}

export function areAmenityListsEqual(a: readonly string[], b: readonly string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((item, index) => item === b[index]);
}

export type CustomAmenityValidation =
  | { ok: true; value: string }
  | { ok: false; code: "empty" | "tooLong" | "duplicate" | "limitReached" };

export function validateCustomAmenity(
  raw: string,
  existing: string[],
): CustomAmenityValidation {
  if (existing.length >= MAX_PROPERTY_AMENITIES) {
    return { ok: false, code: "limitReached" };
  }
  const value = normalizeLabel(raw);
  if (!value) return { ok: false, code: "empty" };
  if (value.length > MAX_AMENITY_LENGTH) return { ok: false, code: "tooLong" };
  const candidateKey = amenityCanonicalKey(value);
  if (existing.some((item) => amenityCanonicalKey(item) === candidateKey)) {
    return { ok: false, code: "duplicate" };
  }
  return { ok: true, value };
}

export type CustomExpenseValidation =
  | { ok: true; value: string }
  | { ok: false; code: "empty" | "tooLong" | "duplicate" | "limitReached" };

export function validateCustomExpenseName(
  raw: string,
  existingNames: string[],
): CustomExpenseValidation {
  if (existingNames.length >= MAX_CUSTOM_COST_EXPENSES) {
    return { ok: false, code: "limitReached" };
  }
  const value = normalizeLabel(raw);
  if (!value) return { ok: false, code: "empty" };
  if (value.length > MAX_COST_EXPENSE_NAME_LENGTH) {
    return { ok: false, code: "tooLong" };
  }
  const canonical = value.toLowerCase();
  if (
    RESERVED_EXPENSE_NAMES.has(canonical) ||
    existingNames.some((item) => normalizeLabel(item).toLowerCase() === canonical)
  ) {
    return { ok: false, code: "duplicate" };
  }
  return { ok: true, value };
}
