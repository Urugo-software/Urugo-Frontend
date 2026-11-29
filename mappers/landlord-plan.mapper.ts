import type { LandlordPlan } from "@/types/auth";
import type { LandlordServiceMode } from "@/types/landlord";

export function toLandlordServiceMode(
  plan: LandlordPlan | null | undefined,
): LandlordServiceMode | null {
  if (plan === "LISTING_ONLY") return "listing_only";
  if (plan === "MANAGED_PLAN") return "managed";
  return null;
}
