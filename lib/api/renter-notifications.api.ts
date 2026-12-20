import api, { AxiosErrorHandler } from "@/lib/axios";

export interface RenterNotificationDto {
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
  };
}

export interface NotificationPaginationDto {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NotificationListResponseDto {
  notifications: RenterNotificationDto[];
  unreadCount: number;
  pagination: NotificationPaginationDto;
}

export interface UnreadCountResponseDto {
  unreadCount: number;
}

export interface MarkAllReadResponseDto {
  count: number;
}

interface DataEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export async function listRenterNotifications(
  page: number = 1,
  limit: number = 10,
  unreadOnly: boolean = false,
): Promise<NotificationListResponseDto> {
  try {
    const params = new URLSearchParams();
    params.set("page", page.toString());
    params.set("limit", limit.toString());
    if (unreadOnly) {
      params.set("unreadOnly", "true");
    }

    const response = await api.get<DataEnvelope<NotificationListResponseDto>>(
      `/api/renter/notifications?${params.toString()}`,
    );
    return response.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function getRenterUnreadCount(): Promise<UnreadCountResponseDto> {
  try {
    const response = await api.get<DataEnvelope<UnreadCountResponseDto>>(
      "/api/renter/notifications/unread-count",
    );
    return response.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function markRenterNotificationAsRead(
  notificationId: string,
): Promise<RenterNotificationDto> {
  try {
    const response = await api.post<DataEnvelope<RenterNotificationDto>>(
      `/api/renter/notifications/${encodeURIComponent(notificationId)}/read`,
    );
    return response.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}

export async function markAllRenterNotificationsAsRead(): Promise<MarkAllReadResponseDto> {
  try {
    const response = await api.post<DataEnvelope<MarkAllReadResponseDto>>(
      "/api/renter/notifications/mark-all-read",
    );
    return response.data.data;
  } catch (error) {
    throw AxiosErrorHandler(error);
  }
}
