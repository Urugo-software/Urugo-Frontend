import api from "@/lib/axios";

export interface ApiAdminUserFullProfileDto {
  identity: {
    id: string;
    name: string;
    email: string;
    phoneNumber: string | null;
    image: string | null;
    city: string | null;
    province: string | null;
    district: string | null;
    sector: string | null;
  };
  account: {
    role: string;
    customerRoles: string[];
    staffRoles: Array<{ id: string; key: string; name: string; isActive: boolean; isSuperAdmin: boolean }>;
    isActive: boolean;
    banned: boolean;
    banReason: string | null;
    emailVerified: boolean;
    phoneVerified: boolean | null;
    lastLogin: string | null;
    createdAt: string;
  };
  properties: Array<{
    id: string;
    propety_number: string;
    title: string;
    district: string;
    city: string;
    status: string;
    moderationStatus: string;
    isActive: boolean;
  }>;
  leases: Array<{
    id: string;
    status: string;
    startDate: string;
    endDate: string | null;
    monthlyRent: number;
    renter: { id: string; name: string };
    property: { id: string; title: string; landlord: { id: string; name: string } };
  }>;
  payments: Array<{
    id: string;
    transactionId: string | null;
    amount: number;
    allocatedTotal: number;
    status: string;
    paymentMethod: string | null;
    createdAt: string;
  }>;
  moderationReports: Array<{
    id: string;
    category: string;
    status: string;
    createdAt: string;
    property: { id: string; title: string };
  }>;
  debtReports: Array<{
    id: string;
    status: string;
    claimedAmount: number;
    createdAt: string;
  }>;
  auditLogs: Array<{
    id: string;
    adminName: string | null;
    action: string;
    targetType: string;
    details: string | null;
    createdAt: string;
  }>;
}

export interface ApiAdminCommunicationRowDto {
  id: string;
  channel: "EMAIL" | "SMS";
  recipient: string;
  subject: string | null;
  messagePreview: string;
  provider: string;
  providerMessageId: string | null;
  status: string;
  failureReason: string | null;
  sentBy: string;
  createdAt: string;
}

export async function getAdminUserFullProfile(userId: string): Promise<ApiAdminUserFullProfileDto> {
  const res = await api.get<{ data: ApiAdminUserFullProfileDto }>(`/api/admin/user/${encodeURIComponent(userId)}/profile`);
  return res.data.data;
}

export async function listAdminUserCommunications(userId: string): Promise<ApiAdminCommunicationRowDto[]> {
  const res = await api.get<{ data: ApiAdminCommunicationRowDto[] }>(`/api/admin/user/${encodeURIComponent(userId)}/communications`);
  return res.data.data;
}

export async function sendAdminUserMessage(
  userId: string,
  payload: { channel: "EMAIL" | "SMS"; subject?: string; message: string; idempotencyKey: string },
) {
  const res = await api.post<{
    data: { channel: "EMAIL" | "SMS"; recipient: string; provider: string; providerMessageId: string | null; status: string };
  }>(`/api/admin/user/${encodeURIComponent(userId)}/communications`, payload);
  return res.data.data;
}
