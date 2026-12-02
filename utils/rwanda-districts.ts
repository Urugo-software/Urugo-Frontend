/** Rwandan districts accepted by the landlord property DTO. */
export const RWANDA_DISTRICTS = [
  "Bugesera",
  "Burera",
  "Gakenke",
  "Gasabo",
  "Gatsibo",
  "Gicumbi",
  "Gisagara",
  "Huye",
  "Kamonyi",
  "Karongi",
  "Kayonza",
  "Kicukiro",
  "Kirehe",
  "Muhanga",
  "Musanze",
  "Ngoma",
  "Ngororero",
  "Nyabihu",
  "Nyagatare",
  "Nyamagabe",
  "Nyamasheke",
  "Nyanza",
  "Nyarugenge",
  "Rubavu",
  "Ruhango",
  "Rulindo",
  "Rusizi",
  "Rutsiro",
  "Rwamagana",
] as const;

export type RwandaDistrict = (typeof RWANDA_DISTRICTS)[number];

const DISTRICT_BY_UPPER = new Map(
  RWANDA_DISTRICTS.map((district) => [district.toUpperCase(), district]),
);

/** Return the canonical district label, or an empty string for legacy data. */
export function normalizeRwandaDistrict(value: string | null | undefined): string {
  if (!value?.trim()) return "";
  return DISTRICT_BY_UPPER.get(value.trim().toUpperCase()) ?? "";
}
