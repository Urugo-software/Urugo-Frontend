import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type {
  LandlordInquiryListParams,
  LandlordInquiryStatusUpdate,
} from "@/api/landlord-inquiries.api";
import {
  changeLandlordInquiryStatus,
  landlordInquiryKeys,
  listLandlordInquiries,
  loadLandlordInquiryDetail,
  sendLandlordInquiryReply,
} from "@/services/landlord-inquiries.service";

export function useLandlordInquiries(
  params: LandlordInquiryListParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: landlordInquiryKeys.list(params),
    queryFn: () => listLandlordInquiries(params),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 20_000,
  });
}

export function useLandlordInquiryDetail(id: string | null, enabled = true) {
  return useQuery({
    queryKey: landlordInquiryKeys.detail(id ?? ""),
    queryFn: () => loadLandlordInquiryDetail(id!),
    enabled: Boolean(id) && enabled,
  });
}

export function useUpdateLandlordInquiryStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: LandlordInquiryStatusUpdate;
    }) => changeLandlordInquiryStatus(id, status),
    onSuccess: async () => {
      // Invalidating the root key refreshes both list and detail queries without duplicate invalidations.
      await queryClient.invalidateQueries({
        queryKey: landlordInquiryKeys.all,
      });
    },
  });
}

export function useReplyToLandlordInquiry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      message,
      idempotencyKey,
    }: {
      id: string;
      message: string;
      idempotencyKey?: string;
    }) => sendLandlordInquiryReply(id, message, idempotencyKey),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: landlordInquiryKeys.all,
      });
    },
  });
}
