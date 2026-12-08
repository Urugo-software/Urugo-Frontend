import api from "@/lib/axios";

export interface ViewingPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ViewingListingSummaryDto {
  propertyId: string;
  propertyName: string;
  propertyMode: "STANDALONE" | "MULTI_UNIT" | null;
  unitListingMode: "SIMILAR" | "DIFFERENT" | null;
  listingType: "STANDALONE_PROPERTY" | "SIMILAR_BUILDING" | "UNIT" | "UNKNOWN";
  displayName: string | null;
  coverImage: string | null;
  images: string[];
  unitId: string | null;
  unitName: string | null;
  parentLocation: string | null;
}

export interface LandlordScheduleDto {
  source: "SCHEDULE";
  id: string;
  propertyId: string;
  unitId: string | null;
  unitNameSnapshot: string | null;
  unitMonthlyRentSnapshot: number | null;
  status: "PENDING" | "CONFIRMED" | "PASSED" | "RESCHEDULED" | "REJECTED";
  requestedDate: string;
  proposedDate: string | null;
  confirmedDate: string | null;
  rejectionReason: string | null;
  notes: string | null;
  cancelledAt: string | null;
  createdAt: string;
  listingSummary?: ViewingListingSummaryDto;
  property: { id: string; title: string; address: string; city: string; district: string };
  homeSeeker: { id: string; name: string; email: string; phoneNumber: string };
}

export interface PublicViewingRequestDto {
  source: "PUBLIC_REQUEST";
  id: string;
  propertyId: string;
  unitId: string | null;
  unitNameSnapshot: string | null;
  unitMonthlyRentSnapshot: number | null;
  requesterName: string;
  requesterPhone: string;
  requesterEmail: string;
  preferredDate: string;
  preferredTime: string;
  note: string | null;
  status: "PENDING" | "ACCEPTED" | "PASSED" | "RESCHEDULE_PROPOSED" | "DECLINED" | "CANCELLED" | "EXPIRED";
  proposedDate: string | null;
  confirmedDate: string | null;
  declineReason: string | null;
  createdAt: string;
  listingSummary?: ViewingListingSummaryDto;
  property: { id: string; title: string; address: string; district: string };
}

export type LandlordViewingDto = LandlordScheduleDto | PublicViewingRequestDto;

export interface LandlordViewingsPage {
  items: LandlordViewingDto[];
  pagination: ViewingPagination;
}

type ApiEnvelope<T> = { data: T };
const landlordBase = "/api/landlord";

async function unwrap<T>(request: Promise<{ data: ApiEnvelope<T> }>): Promise<T> {
  return (await request).data.data;
}

export function getLandlordViewings(params: {
  page: number;
  limit: number;
  status?: "Pending" | "Confirmed" | "Passed" | "Rescheduled" | "Rejected";
  search?: string;
}) {
  return unwrap<LandlordViewingsPage>(api.get(`${landlordBase}/viewings`, { params }));
}

export type ViewingDecision =
  | { source: "SCHEDULE"; action: "CONFIRM" }
  | { source: "SCHEDULE"; action: "REJECT"; reason: string }
  | { source: "SCHEDULE"; action: "RESCHEDULE"; proposedDate: string }
  | { source: "PUBLIC_REQUEST"; action: "ACCEPT" }
  | { source: "PUBLIC_REQUEST"; action: "DECLINE"; reason: string }
  | { source: "PUBLIC_REQUEST"; action: "PROPOSE"; proposedDate: string };

export async function decideLandlordViewing(input: { id: string; decision: ViewingDecision }) {
  const { id, decision } = input;
  if (decision.source === "SCHEDULE") {
    const body = decision.action === "CONFIRM"
      ? { action: decision.action }
      : decision.action === "REJECT"
        ? { action: decision.action, rejectionReason: decision.reason }
        : { action: decision.action, proposedDate: decision.proposedDate };
    const { data } = await api.patch(`${landlordBase}/schedules/${encodeURIComponent(id)}/decision`, body);
    return data;
  }
  const body = decision.action === "ACCEPT"
    ? { decision: decision.action }
    : decision.action === "DECLINE"
      ? { decision: decision.action, declineReason: decision.reason }
      : { decision: decision.action, proposedDate: decision.proposedDate };
  const { data } = await api.patch(`${landlordBase}/public-viewing-requests/${encodeURIComponent(id)}/decision`, body);
  return data;
}
