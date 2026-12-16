import { useMutation, useQuery } from "@tanstack/react-query";
import {
  changeRenterPassword,
  fetchRenterOverview,
  fetchRenterProperty,
  fetchRenterPayments,
  fetchRenterMaintenance,
  fetchRenterDocuments,
  fetchRenterNotifications,
  fetchRenterLease,
  getRenterLeaseDetail,
  getRenterProfile,
  listRenterLeaseDetails,
  type ChangeRenterPasswordPayload,
} from "@/api/renter.api";

export const renterKeys = {
  all: ["renter"] as const,
  profile: ["renter", "profile"] as const,
  leases: ["renter", "leases"] as const,
  leaseDetail: (leaseId: string) => ["renter", "leases", leaseId] as const,
};

export function useRenterProfile(enabled = true) {
  return useQuery({
    queryKey: renterKeys.profile,
    queryFn: getRenterProfile,
    enabled,
    staleTime: 60_000,
  });
}

export function useRenterLeaseDetails(enabled = true) {
  return useQuery({
    queryKey: renterKeys.leases,
    queryFn: listRenterLeaseDetails,
    enabled,
    staleTime: 30_000,
  });
}

export function useRenterLeaseDetail(leaseId: string | null, enabled = true) {
  return useQuery({
    queryKey: renterKeys.leaseDetail(leaseId ?? ""),
    queryFn: () => getRenterLeaseDetail(leaseId!),
    enabled: Boolean(leaseId) && enabled,
    staleTime: 30_000,
  });
}

export function useChangeRenterPassword() {
  return useMutation({
    mutationFn: (payload: ChangeRenterPasswordPayload) =>
      changeRenterPassword(payload),
  });
}

export function useRenterOverview() {
  return useQuery({
    queryKey: ["renter-overview"],
    queryFn: fetchRenterOverview,
  });
}

export function useRenterProperty() {
  return useQuery({
    queryKey: ["renter-property"],
    queryFn: fetchRenterProperty,
  });
}

export function useRenterPayments() {
  return useQuery({
    queryKey: ["renter-payments"],
    queryFn: fetchRenterPayments,
  });
}

export function useRenterMaintenance() {
  return useQuery({
    queryKey: ["renter-maintenance"],
    queryFn: fetchRenterMaintenance,
  });
}

export function useRenterDocuments() {
  return useQuery({
    queryKey: ["renter-documents"],
    queryFn: fetchRenterDocuments,
  });
}

export function useRenterNotifications() {
  return useQuery({
    queryKey: ["renter-notifications"],
    queryFn: fetchRenterNotifications,
  });
}

export function useRenterLease() {
  return useQuery({
    queryKey: ["renter-lease"],
    queryFn: fetchRenterLease,
  });
}
