"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  changeLandlordPassword,
  getLandlordContactVisibility,
  getLandlordProfile,
  listLandlordNotifications,
  markAllLandlordNotificationsRead,
  markLandlordNotificationRead,
  updateLandlordContactVisibility,
  updateLandlordProfile,
  type ChangeLandlordPasswordPayload,
  type LandlordNotificationListParams,
  type UpdateLandlordProfilePayload,
} from "@/lib/api/landlord-account.api";
import { AUTH_SESSION_QUERY_KEY } from "@/services/auth.service";

export const landlordAccountKeys = {
  notificationsAll: ["landlord-notifications"] as const,
  notificationsList: (params: LandlordNotificationListParams) =>
    ["landlord-notifications", "list", params] as const,
  profile: ["landlord-profile"] as const,
  contactVisibility: ["landlord-contact-visibility"] as const,
};

export function useLandlordNotifications(
  params: LandlordNotificationListParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: landlordAccountKeys.notificationsList(params),
    queryFn: () => listLandlordNotifications(params),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 20_000,
  });
}

export function useMarkLandlordNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notificationId: string) =>
      markLandlordNotificationRead(notificationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: landlordAccountKeys.notificationsAll,
      });
    },
  });
}

export function useMarkAllLandlordNotificationsRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => markAllLandlordNotificationsRead(),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: landlordAccountKeys.notificationsAll,
      });
    },
  });
}

export function useLandlordProfile(enabled = true) {
  return useQuery({
    queryKey: landlordAccountKeys.profile,
    queryFn: getLandlordProfile,
    enabled,
    staleTime: 30_000,
  });
}

export function useUpdateLandlordProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateLandlordProfilePayload) =>
      updateLandlordProfile(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(landlordAccountKeys.profile, updated);
      void queryClient.invalidateQueries({ queryKey: AUTH_SESSION_QUERY_KEY });
    },
  });
}

export function useLandlordContactVisibility(enabled = true) {
  return useQuery({
    queryKey: landlordAccountKeys.contactVisibility,
    queryFn: getLandlordContactVisibility,
    enabled,
    staleTime: 30_000,
  });
}

export function useUpdateLandlordContactVisibility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (showPublicContact: boolean) =>
      updateLandlordContactVisibility(showPublicContact),
    onSuccess: (updated) => {
      queryClient.setQueryData(landlordAccountKeys.contactVisibility, updated);
    },
  });
}

export function useChangeLandlordPassword() {
  return useMutation({
    mutationFn: (payload: ChangeLandlordPasswordPayload) =>
      changeLandlordPassword(payload),
  });
}
