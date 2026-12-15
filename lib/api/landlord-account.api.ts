import api from "@/lib/axios";
import type { LandlordNotificationItem } from "@/types/landlord";
import {
  LANDLORD_PASSWORD_POLICY_REGEX,
  mapNotificationTypeToCategory,
} from "@/utils/landlord-account";

export { LANDLORD_PASSWORD_POLICY_REGEX, mapNotificationTypeToCategory };

export interface LandlordNotificationDto {
  id: string;
  type: string;
  title: string;
  message: string;
  actionUrl: string | null;
  isRead: boolean;
  createdAt: string;
  sender: {
    id: string;
    name: string;
  } | null;
}

export interface LandlordNotificationListDto {
  notifications: LandlordNotificationDto[];
  unreadCount: number;
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface LandlordNotificationListParams {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}

export interface LandlordProfileDto {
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
  createdAt: string;
  updatedAt: string;
}

export interface UpdateLandlordProfilePayload {
  name?: string;
  phoneNumber?: string;
}

export interface LandlordContactVisibilityDto {
  showPublicContact: boolean;
}

export interface ChangeLandlordPasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export function mapLandlordNotificationDto(
  dto: LandlordNotificationDto,
): LandlordNotificationItem {
  return {
    id: dto.id,
    title: dto.title,
    message: dto.message,
    category: mapNotificationTypeToCategory(dto.type),
    timestamp: dto.createdAt,
    isUnread: !dto.isRead,
    actionHref: dto.actionUrl ?? undefined,
  };
}

export async function listLandlordNotifications(
  params: LandlordNotificationListParams = {},
): Promise<LandlordNotificationListDto> {
  const response = await api.get<{ data: LandlordNotificationListDto }>(
    "/api/landlord/notifications",
    {
      params: {
        ...(params.page ? { page: params.page } : {}),
        ...(params.limit ? { limit: params.limit } : {}),
        ...(params.unreadOnly ? { unreadOnly: true } : {}),
      },
    },
  );
  return response.data.data;
}

export async function markLandlordNotificationRead(
  notificationId: string,
): Promise<LandlordNotificationDto> {
  const response = await api.patch<{ data: LandlordNotificationDto }>(
    `/api/landlord/notifications/${encodeURIComponent(notificationId)}/read`,
  );
  return response.data.data;
}

export async function markAllLandlordNotificationsRead(): Promise<{ count: number }> {
  const response = await api.patch<{ data: { count: number } }>(
    "/api/landlord/notifications/read-all",
  );
  return response.data.data;
}

export async function getLandlordProfile(): Promise<LandlordProfileDto> {
  const response = await api.get<{ data: LandlordProfileDto }>("/api/landlord/me");
  return response.data.data;
}

export async function updateLandlordProfile(
  payload: UpdateLandlordProfilePayload,
): Promise<LandlordProfileDto> {
  const body: UpdateLandlordProfilePayload = {};
  if (payload.name !== undefined) body.name = payload.name;
  if (payload.phoneNumber !== undefined) body.phoneNumber = payload.phoneNumber;
  const response = await api.patch<{ data: LandlordProfileDto }>(
    "/api/landlord/me",
    body,
  );
  return response.data.data;
}

export async function getLandlordContactVisibility(): Promise<LandlordContactVisibilityDto> {
  const response = await api.get<{ data: LandlordContactVisibilityDto }>(
    "/api/landlord/settings/contact-visibility",
  );
  return response.data.data;
}

export async function updateLandlordContactVisibility(
  showPublicContact: boolean,
): Promise<LandlordContactVisibilityDto> {
  const response = await api.patch<{ data: LandlordContactVisibilityDto }>(
    "/api/landlord/settings/contact-visibility",
    { showPublicContact },
  );
  return response.data.data;
}

export async function changeLandlordPassword(
  payload: ChangeLandlordPasswordPayload,
): Promise<void> {
  await api.post("/api/landlord/auth/change-password", {
    currentPassword: payload.currentPassword,
    newPassword: payload.newPassword,
    confirmPassword: payload.confirmPassword,
  });
}
