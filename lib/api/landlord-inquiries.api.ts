import api, { AxiosErrorHandler } from "@/lib/axios";

export type LandlordInquiryBackendStatus =
  | "NEW"
  | "READ"
  | "REPLIED"
  | "ARCHIVED";

export type LandlordInquiryStatusUpdate = "READ" | "ARCHIVED";

export type InquiryReplyDeliveryStatus =
  | "PENDING"
  | "PROCESSING"
  | "RETRY"
  | "SENT"
  | "FAILED";

export interface ApiSuccessEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface LandlordInquiryReplyDto {
  id: string;
  body: string;
  deliveryStatus: InquiryReplyDeliveryStatus;
  sentAt: string | null;
  createdAt: string;
}

export interface LandlordInquiryPropertyDto {
  id: string;
  title: string;
  address: string | null;
  city: string | null;
  district: string | null;
  deletedAt: string | null;
}

export interface LandlordInquiryDto {
  id: string;
  propertyId: string;
  unitId?: string | null;
  unitNameSnapshot?: string | null;
  landlordId: string;
  senderName: string;
  senderPhone: string | null;
  senderEmail: string | null;
  message: string;
  status: LandlordInquiryBackendStatus;
  createdAt: string;
  updatedAt: string;
  property: LandlordInquiryPropertyDto | null;
  _count?: {
    replies: number;
  };
  replies?: LandlordInquiryReplyDto[];
}

export interface LandlordInquiryPaginationDto {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LandlordInquiryListDto {
  inquiries: LandlordInquiryDto[];
  pagination: LandlordInquiryPaginationDto;
}

export interface LandlordInquiryListParams {
  page?: number;
  limit?: number;
  status?: LandlordInquiryBackendStatus;
  propertyId?: string;
  search?: string;
}

export interface LandlordInquiryStatusUpdateResultDto {
  id: string;
  status: LandlordInquiryBackendStatus;
}

const INQUIRIES_BASE = "/api/landlord/inquiries";

async function unwrap<T>(
  request: Promise<{ data: ApiSuccessEnvelope<T> }>,
): Promise<ApiSuccessEnvelope<T>> {
  try {
    return (await request).data;
  } catch (error) {
    AxiosErrorHandler(error);
    throw error;
  }
}

export async function getLandlordInquiries(
  params: LandlordInquiryListParams = {},
): Promise<LandlordInquiryListDto> {
  const envelope = await unwrap<LandlordInquiryListDto>(
    api.get(INQUIRIES_BASE, { params }),
  );
  return envelope.data;
}

export async function getLandlordInquiry(
  id: string,
): Promise<LandlordInquiryDto> {
  const envelope = await unwrap<LandlordInquiryDto>(
    api.get(`${INQUIRIES_BASE}/${encodeURIComponent(id)}`),
  );
  return envelope.data;
}

export async function updateLandlordInquiryStatus(
  id: string,
  status: LandlordInquiryStatusUpdate,
): Promise<ApiSuccessEnvelope<LandlordInquiryStatusUpdateResultDto>> {
  return unwrap<LandlordInquiryStatusUpdateResultDto>(
    api.patch(`${INQUIRIES_BASE}/${encodeURIComponent(id)}/status`, {
      status,
    }),
  );
}

export async function replyToLandlordInquiry(
  id: string,
  message: string,
  idempotencyKey?: string,
): Promise<ApiSuccessEnvelope<LandlordInquiryReplyDto>> {
  return unwrap<LandlordInquiryReplyDto>(
    api.post(
      `${INQUIRIES_BASE}/${encodeURIComponent(id)}/replies`,
      { message },
      idempotencyKey
        ? { headers: { "Idempotency-Key": idempotencyKey } }
        : undefined,
    ),
  );
}
