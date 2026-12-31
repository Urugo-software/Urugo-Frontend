"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  adminDeveloperApi,
  type DeveloperErrorsParams,
  type DeveloperLogsParams,
} from "@/lib/api/admin-developer.api";

export const developerKeys = {
  all: ["admin-developer"] as const,
  health: () => [...developerKeys.all, "health"] as const,
  jobs: () => [...developerKeys.all, "jobs"] as const,
  errors: (params?: DeveloperErrorsParams) => [...developerKeys.all, "errors", params ?? {}] as const,
  database: () => [...developerKeys.all, "database"] as const,
  logs: (params?: DeveloperLogsParams) => [...developerKeys.all, "logs", params ?? {}] as const,
  configuration: () => [...developerKeys.all, "configuration"] as const,
  services: () => [...developerKeys.all, "services"] as const,
  ai: () => [...developerKeys.all, "ai"] as const,
};

export function useDeveloperHealth(enabled = true) {
  return useQuery({
    queryKey: developerKeys.health(),
    queryFn: adminDeveloperApi.getHealth,
    enabled,
    refetchInterval: 60_000,
  });
}

export function useDeveloperJobs(enabled = true) {
  return useQuery({
    queryKey: developerKeys.jobs(),
    queryFn: adminDeveloperApi.getJobs,
    enabled,
    refetchInterval: 60_000,
  });
}

export function useDeveloperErrors(params?: DeveloperErrorsParams, enabled = true) {
  return useQuery({
    queryKey: developerKeys.errors(params),
    queryFn: () => adminDeveloperApi.getErrors(params),
    enabled,
  });
}

export function useDeveloperDatabase(enabled = true) {
  return useQuery({
    queryKey: developerKeys.database(),
    queryFn: adminDeveloperApi.getDatabase,
    enabled,
  });
}

export function useDeveloperLogs(params?: DeveloperLogsParams, enabled = true) {
  return useQuery({
    queryKey: developerKeys.logs(params),
    queryFn: () => adminDeveloperApi.getLogs(params),
    enabled,
  });
}

export function useDeveloperConfiguration(enabled = true) {
  return useQuery({
    queryKey: developerKeys.configuration(),
    queryFn: adminDeveloperApi.getConfiguration,
    enabled,
  });
}

export function useDeveloperServices(enabled = true) {
  return useQuery({
    queryKey: developerKeys.services(),
    queryFn: adminDeveloperApi.getServices,
    enabled,
    refetchInterval: 60_000,
  });
}

export function useDeveloperAi(enabled = true) {
  return useQuery({
    queryKey: developerKeys.ai(),
    queryFn: adminDeveloperApi.getAi,
    enabled,
  });
}

export function useUpdateAiConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: adminDeveloperApi.updateAiConfig,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: developerKeys.ai() });
    },
  });
}

export function useResetAiSetting() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ key, expectedUpdatedAt }: { key: string; expectedUpdatedAt?: string | null }) =>
      adminDeveloperApi.resetAiSetting(key, expectedUpdatedAt),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: developerKeys.ai() });
    },
  });
}

export function useSaveAiCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ providerId, apiKey }: { providerId: string; apiKey: string }) =>
      adminDeveloperApi.saveAiCredential(providerId, apiKey),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: developerKeys.ai() });
    },
  });
}

export function useRemoveAiCredential() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (providerId: string) => adminDeveloperApi.removeAiCredential(providerId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: developerKeys.ai() });
    },
  });
}

export function useDiscoverAiProviderModels() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (providerId: string) => adminDeveloperApi.discoverAiProviderModels(providerId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: developerKeys.ai() });
    },
  });
}

export function useTestAiProvider() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (providerId: string) => adminDeveloperApi.testAiProvider(providerId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: developerKeys.ai() });
    },
  });
}
