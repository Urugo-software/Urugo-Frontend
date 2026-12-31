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

export interface DeveloperSystemLogEntry {
  id: string;
  level: "INFO" | "WARN" | "ERROR";
  service: string;
  environment: string;
  message: string;
  requestId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface DeveloperLogsParams {
  level?: string;
  service?: string;
  environment?: string;
  search?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface DeveloperLogsDto {
  checkedAt: string;
  configured: boolean;
  provider: "postgresql" | null;
  retentionDays?: number;
  entries: DeveloperSystemLogEntry[];
  availableServices?: string[];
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

export type DeveloperServiceHealthStatus = "healthy" | "unavailable" | "unknown" | "not_checked";
export type DeveloperServiceCategory =
  | "database"
  | "media"
  | "email"
  | "sms"
  | "auth"
  | "ai"
  | "monitoring"
  | "payments";

export type DeveloperServiceNoteKey = "no_external_probe" | "see_error_monitoring" | "not_implemented";

export interface DeveloperServiceItem {
  key: string;
  name: string;
  category: DeveloperServiceCategory;
  configured: boolean;
  required: boolean;
  availability: DeveloperServiceHealthStatus;
  latencyMs: number | null;
  metadata: Array<{ key: string; value: string }>;
  noteKey: DeveloperServiceNoteKey | null;
}

export interface DeveloperServicesDto {
  checkedAt: string;
  environment: string;
  summary: {
    total: number;
    configuredCount: number;
    unconfiguredCount: number;
    healthyCount: number;
    unavailableCount: number;
  };
  services: DeveloperServiceItem[];
}

export interface DeveloperAiProviderInfo {
  key: string;
  name: string;
  configured: boolean;
  availability: DeveloperServiceHealthStatus;
  sdkPackage: string;
  models: {
    primary: string;
    fallback: string;
  };
  timeoutMs: number;
  defaultMaxOutputTokens: {
    generateText: number;
    streamText: number;
  };
}

export interface DeveloperAiFeatureInfo {
  key: string;
  endpoint: string;
  method: "POST";
  streaming: boolean;
  languages: string[];
  rateLimited: boolean;
  fallbackEnabled: boolean;
  effectiveMaxOutputTokens: number;
}

export type RuntimeSettingSource = "override" | "environment" | "default";

export interface ProviderCredentialStatus {
  configured: boolean;
  source: "database" | "environment" | "none";
  updatedAt: string | null;
  updatedByName: string | null;
  storageReady: boolean;
  storageUnavailableReason: "ok" | "key_missing" | "key_invalid" | "table_missing";
}

export interface AiModelDiscoveryResult {
  status: "ok" | "auth_error" | "rate_limited" | "empty" | "timeout" | "unavailable" | "unconfigured";
  models: string[];
  checkedAt: string;
}

export interface DeveloperAiProviderCard {
  id: string;
  name: string;
  implementationStatus: "implemented" | "not_implemented";
  sdkPackage: string | null;
  supportedModels: string[];
  discoveredModels?: string[];
  modelDiscoveryStatus?: AiModelDiscoveryResult["status"] | null;
  capabilities: {
    generateText: boolean;
    streamText: boolean;
    connectionTest: boolean;
    modelDiscovery?: boolean;
  };
  credential: ProviderCredentialStatus | null;
  isActivePrimary?: boolean;
  isActiveFallback?: boolean;
  lastTestResult?: AiProviderConnectionTestResult | null;
}

export interface SettingMetadataEntry<T = unknown> {
  key: string;
  value: T;
  source: RuntimeSettingSource;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface EffectiveAiRuntimeConfig {
  enabled: boolean;
  primaryProvider: string;
  fallbackProvider: string;
  primaryModel: string;
  fallbackModel: string;
  features: {
    generate_description: { enabled: boolean; maxTokens: number };
    translate_description: { enabled: boolean; maxTokens: number };
  };
  entries: Record<string, SettingMetadataEntry>;
  cacheTtlSeconds: number;
}

export interface AiProviderConnectionTestResult {
  status:
    | "ok"
    | "auth_error"
    | "rate_limited"
    | "unsupported_model"
    | "model_list_unavailable"
    | "timeout"
    | "unavailable"
    | "unconfigured"
    | "not_implemented";
  latencyMs: number | null;
  checkedAt: string;
  message: string;
  modelsChecked?: string[];
  missingModels?: string[];
}

export interface DeveloperAiOverviewDto {
  checkedAt: string;
  environment: string;
  readOnlyMode: boolean;
  providers: DeveloperAiProviderInfo[];
  rateLimit: {
    scope: "per_landlord_or_ip";
    maxRequests: number;
    windowMs: number;
  };
  features: DeveloperAiFeatureInfo[];
  telemetry: {
    available: false;
    reason: "no_persistent_ai_telemetry";
    requestCount: null;
    errorCount: null;
    tokenUsage: null;
    averageLatencyMs: null;
  };
  permissions: {
    viewPermission: "ai.view";
    managePermission: "ai.manage";
  };
  tokenLimitBounds?: {
    min: number;
    max: number;
  };
  providerCatalog?: DeveloperAiProviderCard[];
  runtimeConfig?: EffectiveAiRuntimeConfig;
  credentialPermission?: "ai.credentials.manage";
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
  getLogs: (params?: DeveloperLogsParams) => {
    const qs = new URLSearchParams();
    qs.set("page", String(params?.page ?? 1));
    qs.set("limit", String(params?.limit ?? 25));
    if (params?.level && params.level !== "all") qs.set("level", params.level);
    if (params?.service && params.service !== "all") qs.set("service", params.service);
    if (params?.environment && params.environment !== "all") qs.set("environment", params.environment);
    if (params?.search?.trim()) qs.set("search", params.search.trim());
    if (params?.from) qs.set("from", params.from);
    if (params?.to) qs.set("to", params.to);
    return fetchDeveloperEndpoint<DeveloperLogsDto>(`logs?${qs.toString()}`);
  },
  getConfiguration: () => fetchDeveloperEndpoint<DeveloperConfigurationDto>("configuration"),
  getServices: () => fetchDeveloperEndpoint<DeveloperServicesDto>("services"),
  getAi: () => fetchDeveloperEndpoint<DeveloperAiOverviewDto>("ai"),
  updateAiConfig: async (payload: {
    updates: Record<string, unknown>;
    expectedUpdatedAt?: Record<string, string | null>;
  }): Promise<EffectiveAiRuntimeConfig> => {
    const res = await api.patch<Envelope<EffectiveAiRuntimeConfig>>(
      "/api/admin/developer/ai/config",
      payload,
    );
    return res.data.data;
  },
  resetAiSetting: async (key: string, expectedUpdatedAt?: string | null): Promise<EffectiveAiRuntimeConfig> => {
    const query =
      expectedUpdatedAt !== undefined && expectedUpdatedAt !== null
        ? `?expectedUpdatedAt=${encodeURIComponent(expectedUpdatedAt)}`
        : "";
    const res = await api.delete<Envelope<EffectiveAiRuntimeConfig>>(
      `/api/admin/developer/ai/config/${encodeURIComponent(key)}${query}`,
    );
    return res.data.data;
  },
  saveAiCredential: async (providerId: string, apiKey: string): Promise<ProviderCredentialStatus> => {
    const res = await api.put<Envelope<ProviderCredentialStatus>>(
      `/api/admin/developer/ai/providers/${encodeURIComponent(providerId)}/credential`,
      { apiKey },
    );
    return res.data.data;
  },
  removeAiCredential: async (providerId: string): Promise<ProviderCredentialStatus> => {
    const res = await api.delete<Envelope<ProviderCredentialStatus>>(
      `/api/admin/developer/ai/providers/${encodeURIComponent(providerId)}/credential`,
    );
    return res.data.data;
  },
  discoverAiProviderModels: async (providerId: string): Promise<AiModelDiscoveryResult> => {
    const res = await api.get<Envelope<AiModelDiscoveryResult>>(
      `/api/admin/developer/ai/providers/${encodeURIComponent(providerId)}/models`,
    );
    return res.data.data;
  },
  testAiProvider: async (providerId: string): Promise<AiProviderConnectionTestResult> => {
    const res = await api.post<Envelope<AiProviderConnectionTestResult>>(
      `/api/admin/developer/ai/providers/${encodeURIComponent(providerId)}/test`,
    );
    return res.data.data;
  },
};
