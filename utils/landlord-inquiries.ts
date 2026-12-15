import type {
  InquiryReplyDeliveryStatus,
  LandlordInquiryBackendStatus,
  LandlordInquiryDto,
  LandlordInquiryReplyDto,
} from "../lib/api/landlord-inquiries.api";

export const MAX_INQUIRY_SEARCH_LENGTH = 120;
export const MAX_INQUIRY_REPLY_LENGTH = 2000;

export interface LandlordInquiryReplyItem {
  id: string;
  body: string;
  deliveryStatus: InquiryReplyDeliveryStatus;
  sentAt: string | null;
  createdAt: string;
}

export interface LandlordInquiryItem {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocation: string | null;
  propertyDeleted: boolean;
  unitName: string | null;
  visitorName: string;
  visitorPhone: string | null;
  visitorEmail: string | null;
  message: string;
  status: LandlordInquiryBackendStatus;
  createdAt: string;
  updatedAt: string;
  replyCount: number;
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
  return {
    id: dto.id,
    body: dto.body,
    deliveryStatus: dto.deliveryStatus,
    sentAt: dto.sentAt ?? null,
    createdAt: dto.createdAt,
  };
}

export function mapLandlordInquiry(
  dto: LandlordInquiryDto,
): LandlordInquiryItem {
  const property = dto.property;
  const locationParts = [
    property?.address,
    property?.district,
    property?.city,
  ].filter(
    (part): part is string =>
      typeof part === "string" && part.trim().length > 0,
  );

  const replies = Array.isArray(dto.replies)
    ? dto.replies.map(mapLandlordInquiryReply)
    : null;

  return {
    id: dto.id,
    propertyId: dto.propertyId,
    propertyTitle: firstNonEmpty(property?.title) ?? dto.propertyId,
    propertyLocation:
      locationParts.length > 0
        ? Array.from(new Set(locationParts)).join(", ")
        : null,
    propertyDeleted: Boolean(property?.deletedAt),
    unitName: firstNonEmpty(dto.unitNameSnapshot),
    visitorName: firstNonEmpty(dto.senderName) ?? "Visitor",
    visitorPhone: firstNonEmpty(dto.senderPhone),
    visitorEmail: firstNonEmpty(dto.senderEmail),
    message: dto.message,
    status: dto.status,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    replyCount: dto._count?.replies ?? replies?.length ?? 0,
    replies,
  };
}

export function generateInquiryReplyIdempotencyKey(): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `irep-${rand}`;
}

export interface InquiryPageState {
  page: number;
  forSearch: string;
}

/**
 * Coordinates pagination with a debounced search term so typing on page > 1
 * never triggers an intermediate unfiltered page-1 request before debounce settles.
 */
export function resolveInquiryPage(
  pageState: InquiryPageState,
  debouncedSearch: string,
): number {
  return pageState.forSearch === debouncedSearch
    ? Math.max(1, pageState.page)
    : 1;
}

/**
 * Clamps the current page to the last valid server page without ever dropping below 1.
 */
export function getClampedInquiryPage(
  currentPage: number,
  totalPages: number,
): number {
  const maxPage = Math.max(1, totalPages);
  return Math.min(Math.max(1, currentPage), maxPage);
}

export interface InquiryContactVisibilityState {
  showPublicContact: boolean;
  phoneNumber: string | null;
  email: string | null;
}

/**
 * Resolves contact visibility badge props strictly when both profile and
 * visibility queries have succeeded with real backend data.
 */
export function resolveInquiryContactVisibility(
  profileQuery: {
    isSuccess: boolean;
    data?: { phoneNumber?: string | null; email?: string | null } | null;
  },
  visibilityQuery: {
    isSuccess: boolean;
    data?: { showPublicContact?: boolean } | null;
  },
): InquiryContactVisibilityState | null {
  if (
    !profileQuery.isSuccess ||
    !visibilityQuery.isSuccess ||
    !profileQuery.data ||
    typeof visibilityQuery.data?.showPublicContact !== "boolean"
  ) {
    return null;
  }

  return {
    showPublicContact: visibilityQuery.data.showPublicContact,
    phoneNumber: profileQuery.data.phoneNumber ?? null,
    email: profileQuery.data.email ?? null,
  };
}
