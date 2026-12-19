import api, { AxiosErrorHandler } from "@/lib/axios";
import { useRenterWorkspace } from "@/store/renter-workspace.store";
import { summarizeRenterPayments } from "@/utils/renter-helpers";

export interface RenterProfileDto {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  image: string | null;
  country: string | null;
  city: string | null;
  province: string | null;
  district: string | null;
  sector: string | null;
  cell: string | null;
  address: string | null;
}

export interface RenterLeasePropertyDto {
  id: string;
  title: string;
  address: string;
  city: string | null;
  province: string | null;
  district: string | null;
  sector: string | null;
  property_type: string;
}

export interface RenterLeaseDetailDto {
  id: string;
  startDate: string;
  endDate: string | null;
  graceDays: number;
  graceEndDate: string | null;
  monthlyRent: number;
  initialPayment: number;
  securityDeposit: number;
  paymentFrequency: string;
  paymentDueDay: number | null;
  allowInstallments: boolean;
  earlyTerminationRentPolicy: string;
  prepaidRentTerminationPolicy: string;
  billingStartDate: string | null;
  billingEndDate: string | null;
  pausedAt: string | null;
  reactivatedAt: string | null;
  terminatedAt: string | null;
  includesWater: boolean;
  includesElectricity: boolean;
  status: string;
  isActive: boolean;
  createdAt: string;
  property: RenterLeasePropertyDto;
  unit: { id: string; displayName: string | null; unitType: string | null; floor: number | null } | null;
  landlord: { name: string };
}

export interface ChangeRenterPasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

interface DataEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export async function getRenterProfile(): Promise<RenterProfileDto> {
  try {
    const response = await api.get<DataEnvelope<RenterProfileDto>>("/api/renter/me");
    return response.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function listRenterLeaseDetails(): Promise<RenterLeaseDetailDto[]> {
  try {
    const response = await api.get<
      DataEnvelope<{ leases?: RenterLeaseDetailDto[] } | RenterLeaseDetailDto[]>
    >("/api/renter/leases");
    const raw = response.data.data;
    return Array.isArray(raw) ? raw : (raw?.leases ?? []);
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function getRenterLeaseDetail(leaseId: string): Promise<RenterLeaseDetailDto> {
  try {
    const response = await api.get<DataEnvelope<RenterLeaseDetailDto>>(
      `/api/renter/leases/${encodeURIComponent(leaseId)}`,
    );
    return response.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function changeRenterPassword(
  payload: ChangeRenterPasswordPayload,
): Promise<{ message: string }> {
  try {
    const response = await api.post<{ success: boolean; message?: string }>(
      "/api/renter/auth/change-password",
      {
        currentPassword: payload.currentPassword,
        newPassword: payload.newPassword,
        confirmPassword: payload.confirmPassword,
      },
    );
    return { message: response.data?.message ?? "Password changed successfully" };
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

const delay = (ms = 60) => new Promise((res) => setTimeout(res, ms));

export async function fetchRenterOverview() {
  await delay();
  const state = useRenterWorkspace.getState();
  const { pendingPayment } = summarizeRenterPayments(state.payments);

  return {
    profile: state.profile,
    property: state.property,
    nextPayment: pendingPayment ?? state.payments[0],
    maintenanceCount: state.maintenance.filter(
      (m) => m.status === "Pending" || m.status === "In Progress",
    ).length,
  };
}

export async function fetchRenterPayments() {
  await delay();
  return useRenterWorkspace.getState().payments;
}

export async function fetchRenterMaintenance() {
  await delay();
  return useRenterWorkspace.getState().maintenance;
}

export async function fetchRenterDocuments() {
  await delay();
  return useRenterWorkspace.getState().documents;
}

export async function fetchRenterNotifications() {
  await delay();
  return useRenterWorkspace.getState().notifications;
}

export async function fetchRenterLease() {
  await delay();
  return useRenterWorkspace.getState().lease;
}
