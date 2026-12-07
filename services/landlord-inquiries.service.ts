import {
  getLandlordInquiries,
  getLandlordInquiry,
  replyToLandlordInquiry,
  updateLandlordInquiryStatus,
  type LandlordInquiryListParams,
  type LandlordInquiryStatusUpdate,
} from "@/api/landlord-inquiries.api";
import {
  formatInquiryTimestampKigali,
  mapLandlordInquiry,
  mapLandlordInquiryReply,
  type LandlordInquiryItem,
  type LandlordInquiryReplyItem,
} from "@/utils/landlord-inquiries";

export {
  formatInquiryTimestampKigali,
  mapLandlordInquiry,
  mapLandlordInquiryReply,
  type LandlordInquiryItem,
  type LandlordInquiryReplyItem,
};

export interface LandlordInquiryPageResult {
  inquiries: LandlordInquiryItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const landlordInquiryKeys = {
  all: ["landlord", "inquiries"] as const,
  list: (params: LandlordInquiryListParams = {}) =>
    [...landlordInquiryKeys.all, "list", params] as const,
  detail: (id: string) => [...landlordInquiryKeys.all, "detail", id] as const,
};

export async function listLandlordInquiries(
  params: LandlordInquiryListParams = {},
): Promise<LandlordInquiryPageResult> {
  const safeLimit = params.limit
    ? Math.min(Math.max(1, params.limit), 50)
    : 15;
  const result = await getLandlordInquiries({
    page: params.page ?? 1,
    limit: safeLimit,
    ...(params.status ? { status: params.status } : {}),
    ...(params.propertyId ? { propertyId: params.propertyId } : {}),
  });

  const rawInquiries = Array.isArray(result?.inquiries) ? result.inquiries : [];
  const rawPagination = result?.pagination;
  const total =
    rawPagination?.total ?? rawPagination?.totalItems ?? rawInquiries.length;
  const page = rawPagination?.page ?? params.page ?? 1;
  const limit = rawPagination?.limit ?? rawPagination?.pageSize ?? safeLimit;
  const totalPages =
    rawPagination?.totalPages ?? Math.max(1, Math.ceil(total / limit));

  return {
    inquiries: rawInquiries.map(mapLandlordInquiry),
    pagination: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}

export async function loadLandlordInquiryDetail(
  id: string,
): Promise<LandlordInquiryItem> {
  const dto = await getLandlordInquiry(id);
  return mapLandlordInquiry(dto);
}

export function changeLandlordInquiryStatus(
  id: string,
  status: LandlordInquiryStatusUpdate,
) {
  return updateLandlordInquiryStatus(id, status);
}

export function sendLandlordInquiryReply(id: string, message: string) {
  return replyToLandlordInquiry(id, message.trim());
}
