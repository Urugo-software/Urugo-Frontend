import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  listRenterNotifications,
  getRenterUnreadCount,
  markRenterNotificationAsRead,
  markAllRenterNotificationsAsRead,
} from "@/lib/api/renter-notifications.api";

export const renterNotificationKeys = {
  all: ["renter", "notifications"] as const,
  lists: () => [...renterNotificationKeys.all, "list"] as const,
  list: (page: number, limit: number, unreadOnly: boolean) =>
    [...renterNotificationKeys.lists(), { page, limit, unreadOnly }] as const,
  unreadCount: () => [...renterNotificationKeys.all, "unread-count"] as const,
};

export function useRenterNotificationsList(
  page: number = 1,
  limit: number = 10,
  unreadOnly: boolean = false,
  enabled: boolean = true,
) {
  return useQuery({
    queryKey: renterNotificationKeys.list(page, limit, unreadOnly),
    queryFn: () => listRenterNotifications(page, limit, unreadOnly),
    enabled,
    staleTime: 30_000,
    placeholderData: (previousData) => previousData,
  });
}

export function useRenterNotificationsUnreadCount(enabled: boolean = true) {
  return useQuery({
    queryKey: renterNotificationKeys.unreadCount(),
    queryFn: getRenterUnreadCount,
    enabled,
    staleTime: 10_000,
  });
}

export function useMarkRenterNotificationAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationId: string) =>
      markRenterNotificationAsRead(notificationId),
    onSuccess: () => {
      // Invalidate all notification queries to sync state
      queryClient.invalidateQueries({
        queryKey: renterNotificationKeys.all,
      });
    },
  });
}

export function useMarkAllRenterNotificationsAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => markAllRenterNotificationsAsRead(),
    onSuccess: () => {
      // Invalidate all notification queries to sync state
      queryClient.invalidateQueries({
        queryKey: renterNotificationKeys.all,
      });
    },
  });
}
