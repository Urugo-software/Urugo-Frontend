import api, { AxiosErrorHandler } from "@/lib/axios";

export interface RenterNotificationPreferences {
  id: string;
  userId: string;
  rentDueEmail: boolean;
  leaseEmail: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPreferencesResponse {
  success: boolean;
  message: string;
  data: RenterNotificationPreferences;
}

/**
 * Get notification preferences for the authenticated renter
 */
export async function getNotificationPreferences(): Promise<RenterNotificationPreferences> {
  try {
    const response = await api.get<NotificationPreferencesResponse>(
      "/api/renter/settings/notification-preferences",
    );
    return response.data.data;
  } catch (error) {
    AxiosErrorHandler(error);
    throw new Error("Unreachable");
  }
}

/**
 * Update notification preferences for the authenticated renter
 */
export async function updateNotificationPreferences(updates: {
  rentDueEmail?: boolean;
  leaseEmail?: boolean;
}): Promise<RenterNotificationPreferences> {
  try {
    const response = await api.patch<NotificationPreferencesResponse>(
      "/api/renter/settings/notification-preferences",
      updates,
    );
    return response.data.data;
  } catch (error) {
    AxiosErrorHandler(error);
    throw new Error("Unreachable");
  }
}
