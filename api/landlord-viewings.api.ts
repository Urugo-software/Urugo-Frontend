import api from "@/lib/axios";

export interface ViewingPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LandlordScheduleDto {
  id: string;
  propertyId: string;
  unitId: string | null;
  unitNameSnapshot: string | null;
  unitMonthlyRentSnapshot: number | null;
  status: "PENDING" | "CONFIRMED" | "RESCHEDULED" | "REJECTED";
  requestedDate: string;
  proposedDate: string | null;
  confirmedDate: string | null;
  rejectionReason: string | null;
  notes: string | null;
  cancelledAt: string | null;
  createdAt: string;
  property: { id: string; title: string; address: string; city: string; district: string };
  homeSeeker: { id: string; name: string; email: string; phoneNumber: string };
}

export interface PublicViewingRequestDto {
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
  status: "PENDING" | "ACCEPTED" | "RESCHEDULE_PROPOSED" | "DECLINED" | "CANCELLED" | "EXPIRED";
  proposedDate: string | null;
  confirmedDate: string | null;
  declineReason: string | null;
  createdAt: string;
  property: { id: string; title: string; address: string; district: string };
}

export interface PageResponse<T> {
  items?: T[];
  schedules?: T[];
  requests?: T[];
  pagination: ViewingPagination;
}

interface ApiEnvelope<T> {
  data: T;
}

const landlordBase = "/api/landlord";

async function unwrap<T>(request: Promise<{ data: ApiEnvelope<T> }>): Promise<T> {
  return (await request).data.data;
}

export function getLandlordSchedules(page = 1, limit = 50) {
  return unwrap<PageResponse<LandlordScheduleDto>>(
    api.get(`${landlordBase}/schedules`, { params: { page, limit } }),
  );
}

export function getLandlordPublicViewingRequests(page = 1, limit = 50) {
  return unwrap<PageResponse<PublicViewingRequestDto>>(
    api.get(`${landlordBase}/public-viewing-requests`, { params: { page, limit } }),
  );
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
    return unwrap<unknown>(api.patch(`${landlordBase}/schedules/${encodeURIComponent(id)}/decision`, body));
  }

  const body = decision.action === "ACCEPT"
    ? { decision: decision.action }
    : decision.action === "DECLINE"
      ? { decision: decision.action, declineReason: decision.reason }
      : { decision: decision.action, proposedDate: decision.proposedDate };
  return unwrap<unknown>(api.patch(`${landlordBase}/public-viewing-requests/${encodeURIComponent(id)}/decision`, body));
}
