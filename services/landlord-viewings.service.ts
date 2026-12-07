import { getLandlordViewings, decideLandlordViewing, type ViewingDecision } from "@/api/landlord-viewings.api";
import { mapLandlordSchedule, mapPublicViewingRequest } from "@/mappers/landlord-viewing.mapper";

export const landlordViewingKeys = {
  all: ["landlord", "viewings"] as const,
  list: (params: { page: number; limit: number; status?: string; search?: string }) => ["landlord", "viewings", params] as const,
};

export async function listLandlordViewings(params: {
  page: number;
  limit: number;
  status?: "Pending" | "Confirmed" | "Passed" | "Rescheduled" | "Rejected";
  search?: string;
}) {
  const response = await getLandlordViewings(params);
  return {
    ...response,
    items: response.items.map((item) => item.source === "SCHEDULE"
      ? mapLandlordSchedule(item)
      : mapPublicViewingRequest(item)),
  };
}

export function decideViewing(id: string, decision: ViewingDecision) {
  return decideLandlordViewing({ id, decision });
}
