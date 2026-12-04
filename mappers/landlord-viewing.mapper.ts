import type { LandlordScheduleDto, PublicViewingRequestDto } from "@/api/landlord-viewings.api";
import type { ViewingRequest, ViewingStatus } from "@/types/landlord";

function statusForSchedule(status: LandlordScheduleDto["status"]): ViewingStatus {
  if (status === "CONFIRMED") return "Confirmed";
  if (status === "RESCHEDULED") return "Rescheduled";
  if (status === "REJECTED") return "Rejected";
  return "Pending";
}

function statusForPublicRequest(status: PublicViewingRequestDto["status"]): ViewingStatus {
  if (status === "ACCEPTED") return "Confirmed";
  if (status === "RESCHEDULE_PROPOSED") return "Rescheduled";
  if (status === "DECLINED" || status === "CANCELLED" || status === "EXPIRED") return "Rejected";
  return "Pending";
}

function dateParts(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { date: value, time: "" };
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Kigali",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    date: `${values.year}-${values.month}-${values.day}`,
    time: new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Kigali", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date),
  };
}

export function mapLandlordSchedule(dto: LandlordScheduleDto): ViewingRequest {
  const displayDate = dto.confirmedDate ?? dto.proposedDate ?? dto.requestedDate;
  const { date, time } = dateParts(displayDate);
  return {
    id: dto.id,
    source: "SCHEDULE",
    propertyId: dto.propertyId,
    propertyName: dto.unitNameSnapshot ? `${dto.property.title} · ${dto.unitNameSnapshot}` : dto.property.title,
    requesterName: dto.homeSeeker.name,
    requesterPhone: dto.homeSeeker.phoneNumber,
    requesterEmail: dto.homeSeeker.email,
    preferredDate: date,
    preferredTime: time,
    note: dto.notes ?? undefined,
    status: dto.cancelledAt ? "Rejected" : statusForSchedule(dto.status),
    rejectionReason: dto.rejectionReason ?? undefined,
    createdAt: dto.createdAt,
  };
}

export function mapPublicViewingRequest(dto: PublicViewingRequestDto): ViewingRequest {
  const displayDate = dto.confirmedDate ?? dto.proposedDate ?? dto.preferredDate;
  const { date } = dateParts(displayDate);
  return {
    id: dto.id,
    source: "PUBLIC_REQUEST",
    propertyId: dto.propertyId,
    propertyName: dto.unitNameSnapshot ? `${dto.property.title} · ${dto.unitNameSnapshot}` : dto.property.title,
    requesterName: dto.requesterName,
    requesterPhone: dto.requesterPhone,
    requesterEmail: dto.requesterEmail,
    preferredDate: date,
    preferredTime: dto.preferredTime,
    note: dto.note ?? undefined,
    status: statusForPublicRequest(dto.status),
    rejectionReason: dto.declineReason ?? undefined,
    createdAt: dto.createdAt,
  };
}
