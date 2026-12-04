import {
  decideLandlordViewing,
  getLandlordPublicViewingRequests,
  getLandlordSchedules,
  type PageResponse,
  type ViewingDecision,
} from "@/api/landlord-viewings.api";
import { mapLandlordSchedule, mapPublicViewingRequest } from "@/mappers/landlord-viewing.mapper";

export const landlordViewingKeys = {
  all: ["landlord", "viewings"] as const,
  list: ["landlord", "viewings", "list"] as const,
};

export async function listLandlordViewings() {
  const [schedules, publicRequests] = await Promise.all([
    fetchAllPages(getLandlordSchedules, (page) => page.schedules ?? page.items ?? []),
    fetchAllPages(getLandlordPublicViewingRequests, (page) => page.requests ?? page.items ?? []),
  ]);
  return [
    ...schedules.map(mapLandlordSchedule),
    ...publicRequests.map(mapPublicViewingRequest),
  ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

async function fetchAllPages<T>(
  fetchPage: (page: number, limit?: number) => Promise<PageResponse<T>>,
  getItems: (page: PageResponse<T>) => T[],
): Promise<T[]> {
  const limit = 50;
  const firstPage = await fetchPage(1, limit);
  const items = getItems(firstPage);
  for (let page = 2; page <= firstPage.pagination.totalPages; page += 4) {
    const pages = await Promise.all(
      Array.from({ length: Math.min(4, firstPage.pagination.totalPages - page + 1) }, (_, offset) => fetchPage(page + offset, limit)),
    );
    for (const result of pages) items.push(...getItems(result));
  }
  return items;
}

export function decideViewing(id: string, decision: ViewingDecision) {
  return decideLandlordViewing({ id, decision });
}
