import api from "@/lib/axios";

export type DelegatedScopeType =
  | "LANDLORD"
  | "PROPERTY"
  | "UNIT"
  | "LEASE"
  | "LEASE_AGREEMENT"
  | "REGISTRATION_REQUEST";

export type DelegatedGrantMode = "CHANGE_SPECIFIC" | "OPERATIONAL";
export type DelegatedRequestStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | "EXPIRED";
export type DelegatedGrantStatus = "APPROVED" | "CONSUMED" | "EXHAUSTED" | "REVOKED" | "EXPIRED";

export const DELEGATION_EXECUTION_PERMISSIONS = [
  "delegations.execute.properties",
  "delegations.execute.units",
  "delegations.execute.renters",
  "delegations.execute.leases",
  "delegations.execute.agreements",
] as const;

export type DelegationExecutionPermission = (typeof DELEGATION_EXECUTION_PERMISSIONS)[number];

export const DELEGATION_SCOPES_BY_PERMISSION: Record<DelegationExecutionPermission, readonly DelegatedScopeType[]> = {
  "delegations.execute.properties": ["PROPERTY"],
  "delegations.execute.units": ["UNIT"],
  "delegations.execute.renters": ["PROPERTY", "UNIT", "REGISTRATION_REQUEST"],
  "delegations.execute.leases": ["LEASE"],
  "delegations.execute.agreements": ["LEASE_AGREEMENT"],
};

export interface DelegationRequestDto {
  id: string;
  requesterUserId: string;
  landlordId: string;
  permission: string;
  grantMode: DelegatedGrantMode;
  scopeType: DelegatedScopeType;
  targetResourceId: string | null;
  requestedMaxUses: number;
  requestedTtlSeconds: number;
  proposedPayload: Record<string, unknown> | null;
  approvedPayloadHash: string | null;
  reason: string;
  approvalExpiresAt: string;
  status: DelegatedRequestStatus;
  decidedByUserId: string | null;
  decidedAt: string | null;
  cancelledByUserId: string | null;
  cancelledAt: string | null;
  expiredAt: string | null;
  decisionNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DelegationGrantDto {
  id: string;
  requestId: string;
  landlordId: string;
  granteeUserId: string;
  permission: string;
  grantMode: DelegatedGrantMode;
  scopeType: DelegatedScopeType;
  targetResourceId: string | null;
  approvedPayloadHash: string | null;
  maxUses: number;
  usedCount: number;
  remainingUses: number;
  status: DelegatedGrantStatus;
  approvedAt: string;
  expiresAt: string;
  consumedAt: string | null;
  consumedByExecutionId: string | null;
  exhaustedAt: string | null;
  revokedAt: string | null;
  revokedByUserId: string | null;
  revokeReason: string | null;
  expiredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DelegationExecutionDto {
  id: string;
  grantId: string;
  landlordId: string;
  actorUserId: string;
  permission: string;
  scopeType: DelegatedScopeType;
  targetResourceId: string | null;
  idempotencyKey: string;
  requestPayloadHash: string;
  status: "RESERVED" | "COMMITTED";
  resultSummary: Record<string, unknown> | null;
  outboxWorkId: string | null;
  committedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDelegationRequestPayload {
  landlordId: string;
  permission: DelegationExecutionPermission;
  grantMode: DelegatedGrantMode;
  scopeType: DelegatedScopeType;
  targetResourceId?: string | null;
  requestedMaxUses: number;
  requestedTtlSeconds: number;
  proposedPayload?: Record<string, unknown> | null;
  reason: string;
}

export interface CreateDelegationRequestResponse {
  request: DelegationRequestDto;
  emailDispatchStatus: "PROVIDER_ACCEPTED" | "SKIPPED_TRANSPORT_POLICY" | "FAILED" | "UNKNOWN";
}

// ── Platform Staff Endpoints ──
export async function listAdminDelegationRequests(params?: { landlordId?: string; status?: string }) {
  const { data } = await api.get<{ success: boolean; data: DelegationRequestDto[] }>("/admin/delegations/requests", { params });
  return data.data;
}

export async function createAdminDelegationRequest(payload: CreateDelegationRequestPayload) {
  const { data } = await api.post<{ success: boolean; data: CreateDelegationRequestResponse }>("/admin/delegations/requests", payload);
  return data.data;
}

export async function cancelAdminDelegationRequest(requestId: string, note?: string) {
  const { data } = await api.post<{ success: boolean; data: DelegationRequestDto }>(`/admin/delegations/requests/${encodeURIComponent(requestId)}/cancel`, { note });
  return data.data;
}

export async function listAdminDelegationGrants(params?: { landlordId?: string; status?: string }) {
  const { data } = await api.get<{ success: boolean; data: DelegationGrantDto[] }>("/admin/delegations/grants", { params });
  return data.data;
}

export async function revokeAdminDelegationGrant(grantId: string, reason?: string) {
  const { data } = await api.post<{ success: boolean; data: DelegationGrantDto }>(`/admin/delegations/grants/${encodeURIComponent(grantId)}/revoke`, { reason });
  return data.data;
}

export async function listAdminDelegationExecutions(params?: { grantId?: string; landlordId?: string }) {
  const { data } = await api.get<{ success: boolean; data: DelegationExecutionDto[] }>("/admin/delegations/executions", { params });
  return data.data;
}

// ── Landlord Owner Endpoints ──
export async function listLandlordDelegationRequests(params?: { status?: string }) {
  const { data } = await api.get<{ success: boolean; data: DelegationRequestDto[] }>("/landlord/delegations/requests", { params });
  return data.data;
}

export async function approveLandlordDelegationRequest(requestId: string, token: string) {
  const { data } = await api.post<{ success: boolean; data: DelegationGrantDto }>(
    `/landlord/delegations/requests/${encodeURIComponent(requestId)}/approve`,
    { token },
  );
  return data.data;
}

export async function rejectLandlordDelegationRequest(requestId: string, token: string, note?: string) {
  const { data } = await api.post<{ success: boolean; data: DelegationRequestDto }>(
    `/landlord/delegations/requests/${encodeURIComponent(requestId)}/reject`,
    { token, note },
  );
  return data.data;
}

export async function listLandlordDelegationGrants(params?: { status?: string }) {
  const { data } = await api.get<{ success: boolean; data: DelegationGrantDto[] }>("/landlord/delegations/grants", { params });
  return data.data;
}

export async function revokeLandlordDelegationGrant(grantId: string, reason?: string) {
  const { data } = await api.post<{ success: boolean; data: DelegationGrantDto }>(
    `/landlord/delegations/grants/${encodeURIComponent(grantId)}/revoke`,
    { reason },
  );
  return data.data;
}
