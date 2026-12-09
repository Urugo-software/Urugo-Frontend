import api, { AxiosErrorHandler } from "@/lib/axios";

export type LandlordInquiryBackendStatus =
  | "NEW"
  | "READ"
  | "REPLIED"
  | "ARCHIVED";

export type LandlordInquiryStatusUpdate = "READ" | "ARCHIVED";

export interface ApiSuccessEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface LandlordInquiryReplyDto {
  id: string;
  inquiryId?: string;
  message?: string;
  text?: string;
  body?: string;
  sender?: string;
  senderType?: string;
  senderName?: string;
  createdAt: string;
}

export interface LandlordInquiryPropertyDto {
  id: string;
  title?: string | null;
  name?: string | null;
  address?: string | null;
  district?: string | null;
  sector?: string | null;
  property_type?: string | null;
  propertyType?: string | null;
  status?: string | null;
}

export interface LandlordInquiryDto {
  id: string;
  propertyId: string;
  propertyTitle?: string | null;
  propertyName?: string | null;
  propertyLocation?: string | null;
  property?: LandlordInquiryPropertyDto | null;
  name?: string | null;
  senderName?: string | null;
  visitorName?: string | null;
  phone?: string | null;
  senderPhone?: string | null;
  visitorPhone?: string | null;
  email?: string | null;
  senderEmail?: string | null;
  visitorEmail?: string | null;
  message: string;
  status: LandlordInquiryBackendStatus;
  createdAt: string;
  updatedAt?: string;
  readAt?: string | null;
  repliedAt?: string | null;
  archivedAt?: string | null;
  replies?: LandlordInquiryReplyDto[] | null;
}

export interface LandlordInquiryPaginationDto {
  total?: number;
  totalItems?: number;
  page?: number;
  limit?: number;
  pageSize?: number;
  totalPages?: number;
}

export interface LandlordInquiryListDto {
  inquiries: LandlordInquiryDto[];
  pagination?: LandlordInquiryPaginationDto;
}

export interface LandlordInquiryListParams {
  page?: number;
  limit?: number;
  status?: LandlordInquiryBackendStatus;
  propertyId?: string;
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
  const envelope = await unwrap<LandlordInquiryDto | { inquiry: LandlordInquiryDto }>(
    api.get(`${INQUIRIES_BASE}/${encodeURIComponent(id)}`),
  );
  const payload = envelope.data;
  if (payload && typeof payload === "object" && "inquiry" in payload && payload.inquiry) {
    return payload.inquiry;
  }
  return payload as LandlordInquiryDto;
}

export async function updateLandlordInquiryStatus(
  id: string,
  status: LandlordInquiryStatusUpdate,
): Promise<ApiSuccessEnvelope<LandlordInquiryDto>> {
  return unwrap<LandlordInquiryDto>(
    api.patch(`${INQUIRIES_BASE}/${encodeURIComponent(id)}/status`, {
      status,
    }),
  );
}

export async function replyToLandlordInquiry(
  id: string,
  message: string,
): Promise<ApiSuccessEnvelope<LandlordInquiryReplyDto | LandlordInquiryDto | null>> {
  return unwrap<LandlordInquiryReplyDto | LandlordInquiryDto | null>(
    api.post(`${INQUIRIES_BASE}/${encodeURIComponent(id)}/replies`, {
      message,
    }),
  );
}

