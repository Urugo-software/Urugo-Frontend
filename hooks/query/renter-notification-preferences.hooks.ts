import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
  type RenterNotificationPreferences,
} from "../../lib/api/renter-notification-preferences.api";

export const NOTIFICATION_PREFERENCES_QUERY_KEY = ["renter", "notification-preferences"] as const;

/**
 * Hook to fetch the authenticated renter's notification preferences
 * Returns sensible defaults if preferences haven't been created yet
 */
export function useRenterNotificationPreferences() {
  return useQuery({
    queryKey: NOTIFICATION_PREFERENCES_QUERY_KEY,
    queryFn: getNotificationPreferences,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
}

/**
 * Hook to update the authenticated renter's notification preferences
 * Automatically invalidates cached data and updates optimistically
 */
export function useUpdateRenterNotificationPreferences() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateNotificationPreferences,
    onMutate: async (newPreferences) => {
      // Cancel outgoing refetches to prevent overwriting optimistic update
      await queryClient.cancelQueries({
        queryKey: NOTIFICATION_PREFERENCES_QUERY_KEY,
      });

      // Snapshot previous value
      const previousData = queryClient.getQueryData<RenterNotificationPreferences>(
        NOTIFICATION_PREFERENCES_QUERY_KEY,
      );

      // Optimistically update the cache
      if (previousData) {
        queryClient.setQueryData<RenterNotificationPreferences>(
          NOTIFICATION_PREFERENCES_QUERY_KEY,
          {
            ...previousData,
            ...newPreferences,
          },
        );
      }

      return { previousData };
    },
    onError: (err, newPreferences, context) => {
      // Rollback on error
      if (context?.previousData) {
        queryClient.setQueryData(
          NOTIFICATION_PREFERENCES_QUERY_KEY,
          context.previousData,
        );
      }
    },
    onSuccess: () => {
      // Refetch to ensure consistency with server
      queryClient.invalidateQueries({
        queryKey: NOTIFICATION_PREFERENCES_QUERY_KEY,
      });
    },
  });
}
