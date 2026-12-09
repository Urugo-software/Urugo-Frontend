import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: landlordInquiryKeys.all }),
        queryClient.invalidateQueries({
          queryKey: landlordInquiryKeys.detail(variables.id),
        }),
      ]);
    },
  });
}

export function useReplyToLandlordInquiry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, message }: { id: string; message: string }) =>
      sendLandlordInquiryReply(id, message),
    onSuccess: async (_data, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: landlordInquiryKeys.all }),
        queryClient.invalidateQueries({
          queryKey: landlordInquiryKeys.detail(variables.id),
        }),
      ]);
    },
  });
}

