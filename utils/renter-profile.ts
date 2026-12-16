import type { LandlordRenterView } from "@/types/landlord-renter";

function formatDistrictLabel(district: string): string {
  const trimmed = district.trim();
  if (!trimmed) return "";
  if (trimmed === trimmed.toUpperCase()) {
    return trimmed
      .toLowerCase()
      .split(/[_\s-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }
  return trimmed;
}

export function formatRenterLocation(
  renter: Pick<
    LandlordRenterView,
    "cell" | "sector" | "district" | "city" | "province" | "country"
  >,
): string | null {
  const rawParts = [
    renter.cell,
    renter.sector,
    renter.district ? formatDistrictLabel(renter.district) : null,
    renter.city,
    renter.province,
    renter.country,
  ];

  const seen = new Set<string>();
  const parts: string[] = [];

  for (const raw of rawParts) {
    const clean = raw?.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(clean);
  }

  return parts.length > 0 ? parts.join(", ") : null;
}
