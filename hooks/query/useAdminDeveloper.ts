"use client";

import { useQuery } from "@tanstack/react-query";
import { adminDeveloperApi, type DeveloperErrorsParams } from "@/lib/api/admin-developer.api";

export const developerKeys = {
  all: ["admin-developer"] as const,
  health: () => [...developerKeys.all, "health"] as const,
  jobs: () => [...developerKeys.all, "jobs"] as const,
  errors: (params?: DeveloperErrorsParams) => [...developerKeys.all, "errors", params ?? {}] as const,
  database: () => [...developerKeys.all, "database"] as const,
  logs: (page: number, limit: number) => [...developerKeys.all, "logs", page, limit] as const,
  configuration: () => [...developerKeys.all, "configuration"] as const,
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

export function useDeveloperLogs(page = 1, limit = 25, enabled = true) {
  return useQuery({
    queryKey: developerKeys.logs(page, limit),
    queryFn: () => adminDeveloperApi.getLogs({ page, limit }),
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
