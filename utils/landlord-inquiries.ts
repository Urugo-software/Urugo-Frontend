import type {
  LandlordInquiryBackendStatus,
  LandlordInquiryDto,
  LandlordInquiryReplyDto,
} from "../api/landlord-inquiries.api";
import type { AppLocale } from "../i18n/config";

export const INQUIRY_TIME_ZONE = "Africa/Kigali";

export interface LandlordInquiryReplyItem {
  id: string;
  senderLabel: string | null;
  isLandlord: boolean;
  message: string;
  createdAt: string;
}

export interface LandlordInquiryItem {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocation: string | null;
  propertyType: string | null;
  visitorName: string;
  visitorPhone: string | null;
  visitorEmail: string | null;
  message: string;
  status: LandlordInquiryBackendStatus;
  createdAt: string;
  updatedAt: string | null;
  replies: LandlordInquiryReplyItem[] | null;
}

function firstNonEmpty(
  ...values: Array<string | null | undefined>
): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }
  return null;
}

export function mapLandlordInquiryReply(
  dto: LandlordInquiryReplyDto,
): LandlordInquiryReplyItem {
  const senderRaw = (dto.sender ?? dto.senderType ?? "landlord").toLowerCase();
  return {
    id: dto.id,
    senderLabel: firstNonEmpty(dto.senderName) ?? null,
    isLandlord: senderRaw !== "visitor" && senderRaw !== "seeker",
    message: firstNonEmpty(dto.message, dto.text, dto.body) ?? "",
    createdAt: dto.createdAt,
  };
}

export function mapLandlordInquiry(
  dto: LandlordInquiryDto,
): LandlordInquiryItem {
  const property = dto.property;
  const locationParts = [
    property?.sector,
    property?.district,
    property?.address,
  ].filter(
    (part): part is string =>
      typeof part === "string" && part.trim().length > 0,
  );

  return {
    id: dto.id,
    propertyId: dto.propertyId,
    propertyTitle:
      firstNonEmpty(
        dto.propertyTitle,
        dto.propertyName,
        property?.title,
        property?.name,
      ) ?? dto.propertyId,
    propertyLocation:
      firstNonEmpty(dto.propertyLocation) ??
      (locationParts.length > 0
        ? Array.from(new Set(locationParts)).join(", ")
        : null),
    propertyType: firstNonEmpty(
      property?.property_type,
      property?.propertyType,
    ),
    visitorName:
      firstNonEmpty(dto.name, dto.senderName, dto.visitorName) ?? "Visitor",
    visitorPhone: firstNonEmpty(dto.phone, dto.senderPhone, dto.visitorPhone),
    visitorEmail: firstNonEmpty(dto.email, dto.senderEmail, dto.visitorEmail),
    message: dto.message,
    status: dto.status,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt ?? null,
    replies: Array.isArray(dto.replies)
      ? dto.replies.map(mapLandlordInquiryReply)
      : null,
  };
}

export function formatInquiryTimestampKigali(
  isoOrText: string,
  locale: AppLocale = "en",
): string {
  const date = new Date(isoOrText);
  if (Number.isNaN(date.getTime())) return isoOrText;

  return new Intl.DateTimeFormat(locale === "rw" ? "en-RW" : "en-GB", {
    timeZone: INQUIRY_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
}
