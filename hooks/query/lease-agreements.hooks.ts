import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  confirmAndSendLandlordLeaseAgreement,
  getLandlordLeaseAgreement,
  getRenterLeaseAgreement,
  listLandlordLeaseAgreements,
  listRenterLeaseAgreements,
  resendLandlordAgreementInvitation,
  sendLandlordLeaseAgreementForReview,
  submitRenterAgreementReview,
  updateLandlordLeaseAgreement,
  type BackendLeaseAgreementStatus,
} from "@/api/lease-agreements.api";
import type { AgreementArticle, AgreementLanguage } from "@/types/agreement.types";

export const leaseAgreementKeys = {
  all: ["lease-agreements"] as const,
  landlordList: (params?: { status?: BackendLeaseAgreementStatus; search?: string }) =>
    ["lease-agreements", "landlord", params ?? {}] as const,
  landlordDetail: (id: string) => ["lease-agreements", "landlord", "detail", id] as const,
  renterList: ["lease-agreements", "renter"] as const,
  renterDetail: (id: string) => ["lease-agreements", "renter", "detail", id] as const,
};

export function useLandlordLeaseAgreements(
  params?: { status?: BackendLeaseAgreementStatus; search?: string },
  enabled = true,
) {
  return useQuery({
    queryKey: leaseAgreementKeys.landlordList(params),
    queryFn: () => listLandlordLeaseAgreements(params),
    enabled,
    staleTime: 30_000,
  });
}

export function useLandlordLeaseAgreement(id: string, enabled = true) {
  return useQuery({
    queryKey: leaseAgreementKeys.landlordDetail(id),
    queryFn: () => getLandlordLeaseAgreement(id),
    enabled: Boolean(id) && enabled,
    staleTime: 30_000,
  });
}

export function useUpdateLandlordLeaseAgreement() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { language?: AgreementLanguage; articles?: AgreementArticle[] };
    }) => updateLandlordLeaseAgreement(id, payload),
    onSuccess: async (_, vars) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: leaseAgreementKeys.all }),
        client.invalidateQueries({ queryKey: leaseAgreementKeys.landlordDetail(vars.id) }),
      ]);
    },
  });
}

export function useSendLandlordLeaseAgreementForReview() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sendLandlordLeaseAgreementForReview(id),
    onSuccess: async (_, id) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: leaseAgreementKeys.all }),
        client.invalidateQueries({ queryKey: leaseAgreementKeys.landlordDetail(id) }),
      ]);
    },
  });
}

export function useConfirmAndSendLandlordLeaseAgreement() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => confirmAndSendLandlordLeaseAgreement(id),
    onSuccess: async (_, id) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: leaseAgreementKeys.all }),
        client.invalidateQueries({ queryKey: leaseAgreementKeys.landlordDetail(id) }),
      ]);
    },
  });
}

export function useResendLandlordAgreementInvitation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resendLandlordAgreementInvitation(id),
    onSuccess: async (_, id) => {
      await client.invalidateQueries({ queryKey: leaseAgreementKeys.landlordDetail(id) });
    },
  });
}

export function useRenterLeaseAgreements(enabled = true) {
  return useQuery({
    queryKey: leaseAgreementKeys.renterList,
    queryFn: listRenterLeaseAgreements,
    enabled,
    staleTime: 30_000,
  });
}

export function useRenterLeaseAgreement(id: string | null, enabled = true) {
  return useQuery({
    queryKey: leaseAgreementKeys.renterDetail(id ?? ""),
    queryFn: () => getRenterLeaseAgreement(id!),
    enabled: Boolean(id) && enabled,
    staleTime: 30_000,
  });
}

export function useSubmitRenterAgreementReview() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { decision: "APPROVE" | "REQUEST_CHANGES"; note?: string };
    }) => submitRenterAgreementReview(id, payload),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: leaseAgreementKeys.all });
    },
  });
}
