import api from "@/lib/axios";

export type DeveloperHealthState = "ok" | "degraded" | "error" | "unknown" | "disabled";
export type WorkerRegistryStatus = "active" | "disabled" | "unavailable";

export interface DeveloperHealthDto {
  checkedAt: string;
  backendApi: {
    status: "ok";
    uptimeSeconds: number;
    nodeVersion: string;
  };
  database: {
    status: DeveloperHealthState;
    latencyMs: number | null;
  };
  backgroundJobs: {
    status: DeveloperHealthState;
    registryStatus: WorkerRegistryStatus;
    registryInitialized: boolean;
    totalRegistered: number;
    startedCount: number | null;
    registeredGroups: string[];
  };
  frontend: {
    status: "unknown";
  };
  incidents: [];
}

export interface DeveloperDatabaseDto {
  checkedAt: string;
  connected: boolean;
  provider: "PostgreSQL";
  environment: string;
  serverVersion: string | null;
  publicTableCount: number | null;
  databaseSizeBytes: number | null;
  serverConnections: {
    total: number;
    active: number;
    idle: number;
    idleInTransaction: number;
  } | null;
  migrations: {
    appliedCount: number | null;
    failedCount: number | null;
    rolledBackCount: number | null;
    localMigrationCount: number | null;
    pendingCount: number | null;
    extraAppliedCount: number | null;
    pendingNames: string[];
    health: DeveloperHealthState;
  };
  incidents: [];
}

export interface DeveloperWorkerTelemetry {
  isRunning: boolean;
  isStopping: boolean;
  isTickActive: boolean;
  consecutiveErrors: number;
  lastTickAt: string | null;
  lastSuccessAt: string | null;
  lastErrorAt: string | null;
  lastErrorName: string | null;
  lastErrorCode: string | null;
}

export interface DeveloperWorkerRow {
  name: string;
  registered: true;
  started: boolean | null;
  outboxTable: string | null;
  telemetry: DeveloperWorkerTelemetry | null;
}

export interface DeveloperOutboxSummaryRow {
  table: string;
  worker: string;
  available: boolean;
  total: number;
  expiredLeaseCount: number | null;
  countsByStatus: Record<string, number>;
}

export interface DeveloperJobsDto {
  checkedAt: string;
  registryStatus: WorkerRegistryStatus;
  registryInitialized: boolean;
  summary: {
    totalRegistered: number;
    startedCount: number | null;
    notStartedCount: number | null;
  };
  workers: DeveloperWorkerRow[];
  outboxes: DeveloperOutboxSummaryRow[];
}

export type SentryApiStatus =
  | "unconfigured"
  | "ok"
  | "auth_error"
  | "forbidden"
  | "rate_limited"
  | "timeout"
  | "unavailable"
  | "invalid_response";

export interface DeveloperSentryIssue {
  id: string;
  title: string;
  level: "error" | "warning" | "fatal" | "info" | "debug" | "unknown";
  projectSlug: string;
  count: number;
  firstSeen: string | null;
  lastSeen: string | null;
  culprit: string | null;
  url: string | null;
}

export interface DeveloperErrorsParams {
  level?: string;
  search?: string;
  project?: string;
  limit?: number;
}

export interface DeveloperErrorsDto {
  checkedAt: string;
  configured: boolean;
  provider: "sentry";
  plan: "developer_free";
  projects: {
    frontend: { configured: boolean; slug?: string };
    backend: { configured: boolean; slug?: string };
  };
  apiAccessConfigured: boolean;
  apiStatus: SentryApiStatus;
  apiError: string | null;
  summary: {
    total: number;
    errorCount: number;
    warningCount: number;
    fatalCount: number;
  } | null;
  issues: DeveloperSentryIssue[];
}

export interface DeveloperLogsDto {
  checkedAt: string;
  configured: boolean;
  provider: null;
  entries: [];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface DeveloperConfigurationDto {
  checkedAt: string;
  environment: string;
  databaseTarget: string;
  nodeVersion: string;
  appVersion: string;
  releaseCommitSha: string | null;
  mailTransportMode: string;
  integrations: Array<{
    key: string;
    label: string;
    configured: boolean;
    required: boolean;
  }>;
  featureFlags: Array<{
    key: string;
    enabled: boolean;
  }>;
}

interface Envelope<T> {
  success: boolean;
  message: string;
  data: T;
}

async function fetchDeveloperEndpoint<T>(path: string): Promise<T> {
  const res = await api.get<Envelope<T>>(`/api/admin/developer/${path}`);
  return res.data.data;
}

export const adminDeveloperApi = {
  getHealth: () => fetchDeveloperEndpoint<DeveloperHealthDto>("health"),
  getJobs: () => fetchDeveloperEndpoint<DeveloperJobsDto>("jobs"),
  getErrors: (params?: DeveloperErrorsParams) => {
    const qs = new URLSearchParams();
    if (params?.level && params.level !== "all") qs.set("level", params.level);
    if (params?.search?.trim()) qs.set("search", params.search.trim());
    if (params?.project && params.project !== "all") qs.set("project", params.project);
    if (params?.limit) qs.set("limit", String(params.limit));
    const suffix = qs.toString();
    return fetchDeveloperEndpoint<DeveloperErrorsDto>(suffix ? `errors?${suffix}` : "errors");
  },
  getDatabase: () => fetchDeveloperEndpoint<DeveloperDatabaseDto>("database"),
  getLogs: (params?: { page?: number; limit?: number }) =>
    fetchDeveloperEndpoint<DeveloperLogsDto>(
      `logs?page=${params?.page ?? 1}&limit=${params?.limit ?? 25}`,
    ),
  getConfiguration: () => fetchDeveloperEndpoint<DeveloperConfigurationDto>("configuration"),
};
