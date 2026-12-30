"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api/delegations.api";

export const DELEGATIONS_KEY = ["delegations"] as const;

export function useAdminDelegationRequestsQuery(params?: { landlordId?: string; status?: string }, enabled = true) {
  return useQuery({
    queryKey: [...DELEGATIONS_KEY, "admin", "requests", params ?? {}],
    queryFn: () => api.listAdminDelegationRequests(params),
    enabled,
    staleTime: 15_000,
  });
}

export function useAdminDelegationGrantsQuery(params?: { landlordId?: string; status?: string }, enabled = true) {
  return useQuery({
    queryKey: [...DELEGATIONS_KEY, "admin", "grants", params ?? {}],
    queryFn: () => api.listAdminDelegationGrants(params),
    enabled,
    staleTime: 15_000,
  });
}

export function useAdminDelegationExecutionsQuery(params?: { grantId?: string; landlordId?: string }, enabled = true) {
  return useQuery({
    queryKey: [...DELEGATIONS_KEY, "admin", "executions", params ?? {}],
    queryFn: () => api.listAdminDelegationExecutions(params),
    enabled,
    staleTime: 15_000,
  });
}

export function useCreateAdminDelegationRequestMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.createAdminDelegationRequest,
    onSuccess: () => void qc.invalidateQueries({ queryKey: DELEGATIONS_KEY }),
  });
}

export function useCancelAdminDelegationRequestMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, note }: { requestId: string; note?: string }) =>
      api.cancelAdminDelegationRequest(requestId, note),
    onSuccess: () => void qc.invalidateQueries({ queryKey: DELEGATIONS_KEY }),
  });
}

export function useRevokeAdminDelegationGrantMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ grantId, reason }: { grantId: string; reason?: string }) =>
      api.revokeAdminDelegationGrant(grantId, reason),
    onSuccess: () => void qc.invalidateQueries({ queryKey: DELEGATIONS_KEY }),
  });
}

export function useLandlordDelegationRequestsQuery(params?: { status?: string }) {
  return useQuery({
    queryKey: [...DELEGATIONS_KEY, "landlord", "requests", params ?? {}],
    queryFn: () => api.listLandlordDelegationRequests(params),
    staleTime: 15_000,
  });
}

export function useLandlordDelegationGrantsQuery(params?: { status?: string }) {
  return useQuery({
    queryKey: [...DELEGATIONS_KEY, "landlord", "grants", params ?? {}],
    queryFn: () => api.listLandlordDelegationGrants(params),
    staleTime: 15_000,
  });
}

export function useApproveLandlordDelegationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, token }: { requestId: string; token: string }) =>
      api.approveLandlordDelegationRequest(requestId, token),
    onSuccess: () => void qc.invalidateQueries({ queryKey: DELEGATIONS_KEY }),
  });
}

export function useRejectLandlordDelegationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, token, note }: { requestId: string; token: string; note?: string }) =>
      api.rejectLandlordDelegationRequest(requestId, token, note),
    onSuccess: () => void qc.invalidateQueries({ queryKey: DELEGATIONS_KEY }),
  });
}

export function useRevokeLandlordDelegationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ grantId, reason }: { grantId: string; reason?: string }) =>
      api.revokeLandlordDelegationGrant(grantId, reason),
    onSuccess: () => void qc.invalidateQueries({ queryKey: DELEGATIONS_KEY }),
  });
}
