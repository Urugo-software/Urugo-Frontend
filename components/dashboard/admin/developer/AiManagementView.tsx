"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { AdminShellSection } from "@/components/dashboard/admin/shared/AdminShellSection";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import {
  useDeveloperAi,
  useDiscoverAiProviderModels,
  useRemoveAiCredential,
  useResetAiSetting,
  useSaveAiCredential,
  useTestAiProvider,
  useUpdateAiConfig,
} from "@/hooks/query/useAdminDeveloper";
import type {
  AiModelDiscoveryResult,
  AiProviderConnectionTestResult,
  DeveloperAiOverviewDto,
  DeveloperAiProviderCard,
} from "@/lib/api/admin-developer.api";
import { hasSessionPermission } from "@/utils/admin-permissions";
import { DeveloperStatusBadge } from "./DeveloperStatusBadge";

interface ConfigDraft {
  enabled: boolean;
  primaryProvider: string;
  fallbackProvider: string;
  primaryModel: string;
  fallbackModel: string;
  generateEnabled: boolean;
  generateMaxTokens: string;
  translateEnabled: boolean;
  translateMaxTokens: string;
}

function buildDraft(data: DeveloperAiOverviewDto): ConfigDraft {
  const rc = data.runtimeConfig;
  return {
    enabled: rc?.enabled ?? true,
    primaryProvider: rc?.primaryProvider ?? "groq",
    fallbackProvider: rc?.fallbackProvider ?? "groq",
    primaryModel: rc?.primaryModel ?? data.providers[0]?.models.primary ?? "",
    fallbackModel: rc?.fallbackModel ?? data.providers[0]?.models.fallback ?? "",
    generateEnabled: rc?.features.generate_description.enabled ?? true,
    generateMaxTokens: String(rc?.features.generate_description.maxTokens ?? 800),
    translateEnabled: rc?.features.translate_description.enabled ?? true,
    translateMaxTokens: String(rc?.features.translate_description.maxTokens ?? 1000),
  };
}

function getApiErrorInfo(err: unknown): {
  code?: string;
  message: string;
  fieldErrors?: Record<string, string>;
} {
  const maybeAxios = err as {
    response?: { data?: { code?: string; message?: string; fieldErrors?: Record<string, string> } };
  };
  const data = maybeAxios?.response?.data;
  return {
    code: typeof data?.code === "string" ? data.code : undefined,
    message: data?.message || "Request failed. Please try again.",
    fieldErrors: data?.fieldErrors,
  };
}

export function AiManagementView() {
  const t = useTranslations("admin.developerTools.ai");
  const tStates = useTranslations("admin.developerTools.states");
  const session = useAuthSession();
  const { data, isPending, isError, refetch, isFetching } = useDeveloperAi();

  const canManage = hasSessionPermission(session.data, "ai.manage");
  const isSuperAdmin =
    session.data?.isSuperAdmin === true ||
    session.data?.role === "SUPER_ADMIN" ||
    (Array.isArray(session.data?.roles) && session.data.roles.includes("SUPER_ADMIN"));
  const canManageCredentials =
    isSuperAdmin && hasSessionPermission(session.data, "ai.credentials.manage");

  const updateConfig = useUpdateAiConfig();
  const resetSetting = useResetAiSetting();
  const saveCredential = useSaveAiCredential();
  const removeCredential = useRemoveAiCredential();
  const discoverModels = useDiscoverAiProviderModels();
  const testProvider = useTestAiProvider();

  const [draft, setDraft] = useState<ConfigDraft | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [localTestResults, setLocalTestResults] = useState<Record<string, AiProviderConnectionTestResult>>({});
  const [localDiscovery, setLocalDiscovery] = useState<Record<string, AiModelDiscoveryResult>>({});
  const [activeModalProviderId, setActiveModalProviderId] = useState<string | null>(null);
  const [modalFeedback, setModalFeedback] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [removeTargetProvider, setRemoveTargetProvider] = useState<DeveloperAiProviderCard | null>(null);
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [pendingConfirmAction, setPendingConfirmAction] = useState<"disable_ai" | "switch_provider" | null>(null);

  const activeDraft = data ? draft ?? buildDraft(data) : null;
  const catalog = data?.providerCatalog ?? [];
  const implementedProviders = catalog.filter((p) => p.implementationStatus === "implemented");
  const configuredCount = implementedProviders.filter((p) => p.credential?.configured).length;
  const tokenMin = data?.tokenLimitBounds?.min ?? 100;
  const tokenMax = data?.tokenLimitBounds?.max ?? 4000;

  const activeModalProvider = activeModalProviderId
    ? catalog.find((p) => p.id === activeModalProviderId) ?? null
    : null;

  const modelsForProvider = (providerId: string): string[] => {
    if (providerId === "none") return [];
    const found = implementedProviders.find((p) => p.id === providerId);
    if (!found) return [];
    const discovered = localDiscovery[providerId]?.models ?? found.discoveredModels ?? [];
    return [...new Set([...found.supportedModels, ...discovered])];
  };

  const getTestResult = (provider: DeveloperAiProviderCard): AiProviderConnectionTestResult | null =>
    localTestResults[provider.id] ?? provider.lastTestResult ?? null;

  const sourceLabel = (key: string): string => {
    const src = data?.runtimeConfig?.entries?.[key]?.source;
    if (src === "override") return t("sourceOverride");
    if (src === "environment") return t("sourceEnvironment");
    return t("sourceDefault");
  };

  const hasOverride = (key: string): boolean =>
    data?.runtimeConfig?.entries?.[key]?.source === "override";

  const performSave = async (nextDraft: ConfigDraft) => {
    if (!data?.runtimeConfig) return;
    setFeedback(null);
    setFieldErrors({});

    const expectedUpdatedAt: Record<string, string | null> = {};
    for (const [k, entry] of Object.entries(data.runtimeConfig.entries)) {
      expectedUpdatedAt[k] = entry.updatedAt;
    }

    try {
      await updateConfig.mutateAsync({
        updates: {
          "ai.enabled": nextDraft.enabled,
          "ai.primary_provider": nextDraft.primaryProvider,
          "ai.fallback_provider": nextDraft.fallbackProvider,
          "ai.primary_model": nextDraft.primaryModel,
          "ai.fallback_model": nextDraft.fallbackProvider === "none" ? "" : nextDraft.fallbackModel,
          "ai.generate_description.enabled": nextDraft.generateEnabled,
          "ai.generate_description.max_tokens": Number(nextDraft.generateMaxTokens),
          "ai.translate_description.enabled": nextDraft.translateEnabled,
          "ai.translate_description.max_tokens": Number(nextDraft.translateMaxTokens),
        },
        expectedUpdatedAt,
      });
      setDraft(null);
      setFeedback({ kind: "success", text: t("saveSuccess") });
    } catch (err) {
      const info = getApiErrorInfo(err);
      setFeedback({ kind: "error", text: info.message });
      if (info.fieldErrors) setFieldErrors(info.fieldErrors);
    }
  };

  const handleSaveClick = () => {
    if (!activeDraft || !data?.runtimeConfig) return;
    if (data.runtimeConfig.enabled && !activeDraft.enabled) {
      setPendingConfirmAction("disable_ai");
      return;
    }
    if (data.runtimeConfig.primaryProvider !== activeDraft.primaryProvider) {
      setPendingConfirmAction("switch_provider");
      return;
    }
    void performSave(activeDraft);
  };

  const handleReset = async (key: string) => {
    setFeedback(null);
    setFieldErrors({});
    const expectedUpdatedAt = data?.runtimeConfig?.entries?.[key]?.updatedAt;
    try {
      await resetSetting.mutateAsync({ key, expectedUpdatedAt });
      setDraft(null);
      setFeedback({ kind: "success", text: t("resetSuccess") });
    } catch (err) {
      setFeedback({ kind: "error", text: getApiErrorInfo(err).message });
    }
  };

  const handleDiscoverModels = async (providerId: string) => {
    setFeedback(null);
    setModalFeedback(null);
    try {
      const result = await discoverModels.mutateAsync(providerId);
      setLocalDiscovery((prev) => ({ ...prev, [providerId]: result }));
      const msg = {
        kind: (result.status === "ok" ? "success" : "error") as "success" | "error",
        text: t(`discoveryStatuses.${result.status}`),
      };
      setFeedback(msg);
      if (activeModalProviderId === providerId) setModalFeedback(msg);
    } catch (err) {
      const msg = { kind: "error" as const, text: getApiErrorInfo(err).message };
      setFeedback(msg);
      if (activeModalProviderId === providerId) setModalFeedback(msg);
    }
  };

  const handleConnectionTest = async (providerId: string) => {
    setFeedback(null);
    setModalFeedback(null);
    try {
      const result = await testProvider.mutateAsync(providerId);
      setLocalTestResults((prev) => ({ ...prev, [providerId]: result }));
      if (activeModalProviderId === providerId) {
        setModalFeedback({
          kind: result.status === "ok" ? "success" : "error",
          text: t(`testStatuses.${result.status}`),
        });
      }
    } catch (err) {
      const msg = { kind: "error" as const, text: getApiErrorInfo(err).message };
      setFeedback(msg);
      if (activeModalProviderId === providerId) setModalFeedback(msg);
    }
  };

  const handleSaveCredential = async () => {
    if (!activeModalProvider || saveCredential.isPending) return;
    const keyToSave = apiKeyInput.trim();
    const providerId = activeModalProvider.id;
    if (!keyToSave) {
      setModalFeedback({ kind: "error", text: t("credentialEmptyError") });
      return;
    }
    setFeedback(null);
    setModalFeedback(null);
    try {
      await saveCredential.mutateAsync({ providerId, apiKey: keyToSave });
      setApiKeyInput("");
      setLocalTestResults((prev) => {
        const next = { ...prev };
        delete next[providerId];
        return next;
      });
      setLocalDiscovery((prev) => {
        const next = { ...prev };
        delete next[providerId];
        return next;
      });
      const msg = { kind: "success" as const, text: t("credentialSaved") };
      setFeedback(msg);
      setModalFeedback(msg);
    } catch (err) {
      const info = getApiErrorInfo(err);
      const text =
        info.code === "CREDENTIAL_STORAGE_UNAVAILABLE"
          ? `${t("storageUnavailableTitle")}: ${t("errorCodes.CREDENTIAL_STORAGE_UNAVAILABLE")}`
          : info.message;
      const msg = { kind: "error" as const, text };
      setFeedback(msg);
      setModalFeedback(msg);
    }
  };

  const handleConfirmRemoveCredential = async () => {
    if (!removeTargetProvider) return;
    const providerId = removeTargetProvider.id;
    setRemoveTargetProvider(null);
    setFeedback(null);
    setModalFeedback(null);
    try {
      await removeCredential.mutateAsync(providerId);
      setLocalTestResults((prev) => {
        const next = { ...prev };
        delete next[providerId];
        return next;
      });
      const msg = { kind: "success" as const, text: t("credentialRemoved") };
      setFeedback(msg);
      if (activeModalProviderId === providerId) setModalFeedback(msg);
    } catch (err) {
      const info = getApiErrorInfo(err);
      const text =
        info.code === "CREDENTIAL_STORAGE_UNAVAILABLE"
          ? `${t("storageUnavailableTitle")}: ${t("errorCodes.CREDENTIAL_STORAGE_UNAVAILABLE")}`
          : info.message;
      const msg = { kind: "error" as const, text };
      setFeedback(msg);
      if (activeModalProviderId === providerId) setModalFeedback(msg);
    }
  };

  return (
    <AdminShellSection
      title={t("title")}
      description={t("description")}
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setDraft(null);
            setFeedback(null);
            setFieldErrors({});
            void refetch();
          }}
          disabled={isFetching}
          className="rounded-none border-line bg-white text-ink hover:bg-surface"
        >
          <RefreshCw aria-hidden="true" className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
          {t("refresh")}
        </Button>
      }
    >
      {isPending ? (
        <Card className="rounded-none ring-line">
          <CardContent className="p-6 text-[13px] text-body">{tStates("loading")}</CardContent>
        </Card>
      ) : isError || !data || !activeDraft ? (
        <p className="py-4 text-[13px] font-medium text-rose-700">{tStates("error")}</p>
      ) : (
        <div className="space-y-8">
          {feedback ? (
            <p
              role={feedback.kind === "error" ? "alert" : "status"}
              className={`text-[13px] font-medium ${
                feedback.kind === "error" ? "text-rose-700" : "text-emerald-700"
              }`}
            >
              {feedback.text}
            </p>
          ) : null}

          {/* A. AI Overview */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wide text-body">{t("overviewSectionTitle")}</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <Card className="rounded-none bg-white ring-line">
                <CardHeader className="pb-2">
                  <CardDescription className="text-xs">{t("globalEnabledLabel")}</CardDescription>
                  <CardTitle className="text-sm font-bold">
                    <DeveloperStatusBadge
                      state={data.runtimeConfig?.enabled ? "healthy" : "disabled"}
                      label={data.runtimeConfig?.enabled ? tStates("enabled") : tStates("disabled")}
                    />
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card className="rounded-none bg-white ring-line">
                <CardHeader className="pb-2">
                  <CardDescription className="text-xs">{t("primaryProvider")}</CardDescription>
                  <CardTitle className="text-sm font-bold text-ink">
                    {catalog.find((p) => p.id === data.runtimeConfig?.primaryProvider)?.name ?? data.runtimeConfig?.primaryProvider}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card className="rounded-none bg-white ring-line">
                <CardHeader className="pb-2">
                  <CardDescription className="text-xs">{t("primaryModel")}</CardDescription>
                  <CardTitle className="truncate font-mono text-xs font-bold text-ink">
                    {data.runtimeConfig?.primaryModel}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card className="rounded-none bg-white ring-line">
                <CardHeader className="pb-2">
                  <CardDescription className="text-xs">{t("fallbackProvider")}</CardDescription>
                  <CardTitle className="text-sm font-bold text-ink">
                    {data.runtimeConfig?.fallbackProvider === "none"
                      ? t("fallbackNone")
                      : catalog.find((p) => p.id === data.runtimeConfig?.fallbackProvider)?.name ??
                        data.runtimeConfig?.fallbackProvider}
                  </CardTitle>
                </CardHeader>
              </Card>
              <Card className="rounded-none bg-white ring-line">
                <CardHeader className="pb-2">
                  <CardDescription className="text-xs">{t("configuredProvidersLabel")}</CardDescription>
                  <CardTitle className="text-sm font-bold text-ink">
                    {configuredCount} / {implementedProviders.length}
                  </CardTitle>
                </CardHeader>
              </Card>
            </div>
          </section>

          <Separator className="bg-line" />

          {/* B. Providers */}
          <section className="space-y-4">
            <div>
              <h3 className="text-sm font-bold text-ink">{t("providersSectionTitle")}</h3>
              <p className="mt-1 text-xs text-body">{t("providersSectionDescription")}</p>
            </div>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {catalog.map((provider) => {
                const isImplemented = provider.implementationStatus === "implemented";
                const cred = provider.credential;
                const testResult = getTestResult(provider);
                const modelCount = modelsForProvider(provider.id).length;

                return (
                  <Card key={provider.id} className="flex flex-col rounded-none bg-white ring-line">
                    <CardHeader className="space-y-2 pb-4">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base font-bold text-ink">{provider.name}</CardTitle>
                        <DeveloperStatusBadge
                          state={provider.isActivePrimary ? "healthy" : provider.isActiveFallback ? "degraded" : "unknown"}
                          label={
                            provider.isActivePrimary
                              ? t("badgeActivePrimary")
                              : provider.isActiveFallback
                                ? t("badgeActiveFallback")
                                : t("badgeInactive")
                          }
                        />
                      </div>
                      <CardDescription className="text-xs leading-relaxed text-body">
                        {t(`providerDescriptions.${provider.id}`)}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-1 flex-col justify-between gap-5 pt-0">
                      <div className="space-y-3 border-t border-line pt-4 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-body">{t("credentialStatusLabel")}</span>
                          <DeveloperStatusBadge
                            state={cred?.configured ? "configured" : "unconfigured"}
                            label={tStates(cred?.configured ? "configured" : "unconfigured")}
                          />
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-body">{t("credentialSourceLabel")}</span>
                          <span className="font-mono text-ink">
                            {t(`credentialSources.${cred?.source ?? "none"}`)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-body">{t("availableModelsLabel")}</span>
                          <span className="font-mono text-ink">{modelCount}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-body">{t("connectionStatusLabel")}</span>
                          {testResult ? (
                            <DeveloperStatusBadge
                              state={
                                testResult.status === "ok"
                                  ? "healthy"
                                  : testResult.status === "model_list_unavailable" ||
                                      testResult.status === "rate_limited"
                                    ? "degraded"
                                    : "unavailable"
                              }
                              label={t(`testStatuses.${testResult.status}`)}
                            />
                          ) : (
                            <span className="text-body">{t("notTestedYet")}</span>
                          )}
                        </div>
                        {cred?.configured ? (
                          <p className="font-mono text-xs tracking-widest text-body" aria-label={t("credentialMaskedLabel")}>
                            ••••••••••••••••
                          </p>
                        ) : null}
                      </div>

                      {isImplemented ? (
                        <div className="flex flex-wrap gap-2 pt-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setApiKeyInput("");
                              setModalFeedback(null);
                              setActiveModalProviderId(provider.id);
                            }}
                            className="rounded-none border-line bg-white text-ink hover:bg-surface"
                          >
                            {t("configureProvider")}
                          </Button>
                          {canManage ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => void handleConnectionTest(provider.id)}
                              disabled={testProvider.isPending || !cred?.configured}
                              className="rounded-none border-line bg-white text-ink hover:bg-surface"
                            >
                              {testProvider.isPending ? t("testingConnection") : t("testConnection")}
                            </Button>
                          ) : null}
                        </div>
                      ) : null}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>

          <Separator className="bg-line" />

          {/* C. Provider Activation */}
          <Card className="rounded-none bg-white ring-line">
            <CardHeader className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-sm font-bold text-ink">{t("activationSectionTitle")}</CardTitle>
                <span className="text-xs text-body">
                  {t("cacheNotice", { seconds: data.runtimeConfig?.cacheTtlSeconds ?? 20 })}
                </span>
              </div>
              <CardDescription className="text-xs leading-relaxed text-body">
                {t("activationSectionDescription")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="ai-primary-provider" className="text-xs font-semibold text-ink">
                      {t("primaryProvider")}
                    </Label>
                    <span className="text-[11px] text-body">{sourceLabel("ai.primary_provider")}</span>
                  </div>
                  <select
                    id="ai-primary-provider"
                    value={activeDraft.primaryProvider}
                    disabled={!canManage}
                    onChange={(e) => {
                      const nextProv = e.target.value;
                      const models = modelsForProvider(nextProv);
                      setDraft({
                        ...activeDraft,
                        primaryProvider: nextProv,
                        primaryModel: models.includes(activeDraft.primaryModel)
                          ? activeDraft.primaryModel
                          : models[0] ?? "",
                      });
                    }}
                    className="h-10 w-full border border-line bg-white px-3 text-xs text-ink disabled:bg-surface"
                  >
                    {implementedProviders.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors["ai.primary_provider"] ? (
                    <p className="text-xs text-rose-700">{fieldErrors["ai.primary_provider"]}</p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="ai-primary-model" className="text-xs font-semibold text-ink">
                      {t("primaryModel")}
                    </Label>
                    <span className="text-[11px] text-body">{sourceLabel("ai.primary_model")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      id="ai-primary-model"
                      value={activeDraft.primaryModel}
                      disabled={!canManage}
                      onChange={(e) => setDraft({ ...activeDraft, primaryModel: e.target.value })}
                      className="h-10 w-full border border-line bg-white px-3 font-mono text-xs text-ink disabled:bg-surface"
                    >
                      {modelsForProvider(activeDraft.primaryProvider).map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                    {canManage && hasOverride("ai.primary_model") ? (
                      <button
                        type="button"
                        onClick={() => void handleReset("ai.primary_model")}
                        className="shrink-0 text-xs font-semibold text-body underline hover:text-ink"
                      >
                        {t("resetDefault")}
                      </button>
                    ) : null}
                  </div>
                  {fieldErrors["ai.primary_model"] ? (
                    <p className="text-xs text-rose-700">{fieldErrors["ai.primary_model"]}</p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="ai-fallback-provider" className="text-xs font-semibold text-ink">
                      {t("fallbackProvider")}
                    </Label>
                    <span className="text-[11px] text-body">{sourceLabel("ai.fallback_provider")}</span>
                  </div>
                  <select
                    id="ai-fallback-provider"
                    value={activeDraft.fallbackProvider}
                    disabled={!canManage}
                    onChange={(e) => {
                      const nextProv = e.target.value;
                      const models = modelsForProvider(nextProv);
                      setDraft({
                        ...activeDraft,
                        fallbackProvider: nextProv,
                        fallbackModel:
                          nextProv === "none"
                            ? ""
                            : models.includes(activeDraft.fallbackModel)
                              ? activeDraft.fallbackModel
                              : models[0] ?? "",
                      });
                    }}
                    className="h-10 w-full border border-line bg-white px-3 text-xs text-ink disabled:bg-surface"
                  >
                    <option value="none">{t("fallbackNone")}</option>
                    {implementedProviders.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors["ai.fallback_provider"] ? (
                    <p className="text-xs text-rose-700">{fieldErrors["ai.fallback_provider"]}</p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="ai-fallback-model" className="text-xs font-semibold text-ink">
                      {t("fallbackModel")}
                    </Label>
                    <span className="text-[11px] text-body">{sourceLabel("ai.fallback_model")}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      id="ai-fallback-model"
                      value={activeDraft.fallbackProvider === "none" ? "" : activeDraft.fallbackModel}
                      disabled={!canManage || activeDraft.fallbackProvider === "none"}
                      onChange={(e) => setDraft({ ...activeDraft, fallbackModel: e.target.value })}
                      className="h-10 w-full border border-line bg-white px-3 font-mono text-xs text-ink disabled:bg-surface"
                    >
                      {activeDraft.fallbackProvider === "none" ? (
                        <option value="">{t("fallbackNone")}</option>
                      ) : (
                        modelsForProvider(activeDraft.fallbackProvider).map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))
                      )}
                    </select>
                    {canManage && hasOverride("ai.fallback_model") ? (
                      <button
                        type="button"
                        onClick={() => void handleReset("ai.fallback_model")}
                        className="shrink-0 text-xs font-semibold text-body underline hover:text-ink"
                      >
                        {t("resetDefault")}
                      </button>
                    ) : null}
                  </div>
                  {fieldErrors["ai.fallback_model"] ? (
                    <p className="text-xs text-rose-700">{fieldErrors["ai.fallback_model"]}</p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
                <label className="flex items-center gap-2.5 text-xs font-semibold text-ink">
                  <input
                    id="ai-global-enabled"
                    type="checkbox"
                    checked={activeDraft.enabled}
                    disabled={!canManage}
                    onChange={(e) => setDraft({ ...activeDraft, enabled: e.target.checked })}
                  />
                  <span>
                    {t("globalEnabledLabel")}: {activeDraft.enabled ? tStates("enabled") : tStates("disabled")}
                  </span>
                </label>
                <span className="text-xs text-body">
                  {t("rateLimitTitle")}:{" "}
                  {t("rateLimitValue", {
                    max: data.rateLimit.maxRequests,
                    seconds: Math.round(data.rateLimit.windowMs / 1000),
                  })}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* D. AI Features */}
          <Card className="rounded-none bg-white ring-line">
            <CardHeader className="space-y-1.5">
              <CardTitle className="text-sm font-bold text-ink">{t("featuresTitle")}</CardTitle>
              <CardDescription className="text-xs text-body">
                {t("providerDefaultsNote", {
                  gen: data.providers[0]?.defaultMaxOutputTokens.generateText ?? 700,
                  stream: data.providers[0]?.defaultMaxOutputTokens.streamText ?? 800,
                })}
              </CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-line">
              <div className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-semibold text-ink">{t("featureNames.generate_description")}</p>
                  <p className="mt-0.5 font-mono text-xs text-body">POST /api/landlord/ai/generate-description</p>
                </div>
                <div className="flex flex-wrap items-center gap-5 text-xs">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={activeDraft.generateEnabled}
                      disabled={!canManage}
                      onChange={(e) => setDraft({ ...activeDraft, generateEnabled: e.target.checked })}
                    />
                    <span>{activeDraft.generateEnabled ? tStates("enabled") : tStates("disabled")}</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="ai-gen-tokens" className="text-xs text-body">
                      {t("maxTokensLabel", { min: tokenMin, max: tokenMax })}
                    </Label>
                    <Input
                      id="ai-gen-tokens"
                      type="number"
                      min={tokenMin}
                      max={tokenMax}
                      step={1}
                      value={activeDraft.generateMaxTokens}
                      disabled={!canManage}
                      onChange={(e) => setDraft({ ...activeDraft, generateMaxTokens: e.target.value })}
                      className="h-9 w-24 rounded-none border-line bg-white font-mono text-xs"
                    />
                  </div>
                  {canManage && hasOverride("ai.generate_description.max_tokens") ? (
                    <button
                      type="button"
                      onClick={() => void handleReset("ai.generate_description.max_tokens")}
                      className="font-semibold text-body underline hover:text-ink"
                    >
                      {t("resetDefault")}
                    </button>
                  ) : null}
                </div>
                {fieldErrors["ai.generate_description.max_tokens"] ? (
                  <p className="text-xs text-rose-700">{fieldErrors["ai.generate_description.max_tokens"]}</p>
                ) : null}
              </div>

              <div className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-semibold text-ink">{t("featureNames.translate_description")}</p>
                  <p className="mt-0.5 font-mono text-xs text-body">POST /api/landlord/ai/translate-description</p>
                </div>
                <div className="flex flex-wrap items-center gap-5 text-xs">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={activeDraft.translateEnabled}
                      disabled={!canManage}
                      onChange={(e) => setDraft({ ...activeDraft, translateEnabled: e.target.checked })}
                    />
                    <span>{activeDraft.translateEnabled ? tStates("enabled") : tStates("disabled")}</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <Label htmlFor="ai-trans-tokens" className="text-xs text-body">
                      {t("maxTokensLabel", { min: tokenMin, max: tokenMax })}
                    </Label>
                    <Input
                      id="ai-trans-tokens"
                      type="number"
                      min={tokenMin}
                      max={tokenMax}
                      step={1}
                      value={activeDraft.translateMaxTokens}
                      disabled={!canManage}
                      onChange={(e) => setDraft({ ...activeDraft, translateMaxTokens: e.target.value })}
                      className="h-9 w-24 rounded-none border-line bg-white font-mono text-xs"
                    />
                  </div>
                  {canManage && hasOverride("ai.translate_description.max_tokens") ? (
                    <button
                      type="button"
                      onClick={() => void handleReset("ai.translate_description.max_tokens")}
                      className="font-semibold text-body underline hover:text-ink"
                    >
                      {t("resetDefault")}
                    </button>
                  ) : null}
                </div>
                {fieldErrors["ai.translate_description.max_tokens"] ? (
                  <p className="text-xs text-rose-700">{fieldErrors["ai.translate_description.max_tokens"]}</p>
                ) : null}
              </div>

              {canManage ? (
                <div className="flex flex-wrap items-center justify-end gap-3 pt-5">
                  {draft ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setDraft(null);
                        setFieldErrors({});
                      }}
                      className="rounded-none border-line bg-white text-body hover:bg-surface"
                    >
                      {t("cancelChanges")}
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSaveClick}
                    disabled={updateConfig.isPending}
                    className="rounded-none bg-ink text-white hover:bg-ink/90"
                  >
                    {updateConfig.isPending ? t("saving") : t("saveChanges")}
                  </Button>
                </div>
              ) : (
                <p className="pt-4 text-xs text-body">
                  {t("readOnlyNotice", {
                    view: data.permissions.viewPermission,
                    manage: data.permissions.managePermission,
                  })}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Telemetry */}
          <Card className="rounded-none bg-white ring-line">
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-sm font-bold text-ink">{t("telemetryTitle")}</CardTitle>
                <DeveloperStatusBadge state="unknown" label={tStates("unavailable")} />
              </div>
            </CardHeader>
            <CardContent className="space-y-2 text-[13px] text-body">
              <p>{t("telemetryNotice")}</p>
              <p className="text-xs">{t("lastChecked", { time: new Date(data.checkedAt).toLocaleString() })}</p>
            </CardContent>
          </Card>

          {/* Provider Configuration Modal */}
          <ModalDialog
            open={activeModalProvider !== null}
            onClose={() => {
              setActiveModalProviderId(null);
              setApiKeyInput("");
              setModalFeedback(null);
            }}
            title={t("configureProviderTitle", { provider: activeModalProvider?.name ?? "" })}
            maxWidthClassName="max-w-xl"
          >
            {activeModalProvider && activeModalProvider.credential ? (
              <div className="space-y-5">
                {modalFeedback ? (
                  <p
                    role={modalFeedback.kind === "error" ? "alert" : "status"}
                    className={`text-xs font-medium ${
                      modalFeedback.kind === "error" ? "text-rose-700" : "text-emerald-700"
                    }`}
                  >
                    {modalFeedback.text}
                  </p>
                ) : null}

                <div className="space-y-2 text-xs text-body">
                  <div className="flex items-center justify-between">
                    <span>{t("credentialStatusLabel")}</span>
                    <DeveloperStatusBadge
                      state={activeModalProvider.credential.configured ? "configured" : "unconfigured"}
                      label={tStates(activeModalProvider.credential.configured ? "configured" : "unconfigured")}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span>{t("credentialSourceLabel")}</span>
                    <span className="font-mono text-ink">
                      {t(`credentialSources.${activeModalProvider.credential.source}`)}
                    </span>
                  </div>
                  {activeModalProvider.credential.configured ? (
                    <p className="font-mono text-xs tracking-widest text-body" aria-label={t("credentialMaskedLabel")}>
                      ••••••••••••••••
                    </p>
                  ) : null}
                  {activeModalProvider.credential.updatedAt ? (
                    <p className="text-[11px]">
                      {t("credentialUpdatedMeta", {
                        time: new Date(activeModalProvider.credential.updatedAt).toLocaleString(),
                        actor: activeModalProvider.credential.updatedByName ?? t("unknownActor"),
                      })}
                    </p>
                  ) : null}
                  {!activeModalProvider.credential.storageReady ? (
                    <div className="space-y-0.5 text-xs text-amber-700">
                      {activeModalProvider.credential.storageUnavailableReason === "table_missing" ? (
                        <p className="font-semibold">{t("storageUnavailableTitle")}</p>
                      ) : null}
                      <p>{t(`storageReasons.${activeModalProvider.credential.storageUnavailableReason}`)}</p>
                    </div>
                  ) : null}
                </div>

                {canManageCredentials ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleSaveCredential();
                    }}
                    className="space-y-3 border-t border-line pt-4"
                  >
                    <Label htmlFor="ai-credential-input" className="text-xs font-semibold text-ink">
                      {t("apiKeyInputLabel")}
                    </Label>
                    <Input
                      id="ai-credential-input"
                      type="password"
                      autoComplete="new-password"
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      placeholder={t("apiKeyInputPlaceholder")}
                      className="h-10 rounded-none border-line bg-white font-mono text-xs"
                    />
                    <p className="text-[11px] text-body">{t("saveKeyDescription")}</p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        type="submit"
                        size="sm"
                        disabled={
                          !activeModalProvider.credential.storageReady ||
                          saveCredential.isPending ||
                          apiKeyInput.trim().length === 0
                        }
                        className="rounded-none border border-[#0e1116] bg-[#0e1116] px-4 text-white hover:bg-[#0e1116]/90 disabled:opacity-50"
                      >
                        {saveCredential.isPending
                          ? t("savingKey")
                          : activeModalProvider.credential.configured
                            ? t("saveNewKey")
                            : t("saveApiKey")}
                      </Button>
                    </div>
                  </form>
                ) : null}

                {canManage ? (
                  <div className="space-y-3 border-t border-line pt-4">
                    <p className="text-xs font-semibold text-ink">{t("verificationSectionLabel")}</p>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleDiscoverModels(activeModalProvider.id)}
                        disabled={discoverModels.isPending || !activeModalProvider.credential.configured}
                        className="rounded-none border-line bg-white text-ink hover:bg-surface"
                      >
                        {discoverModels.isPending ? t("discoveringModels") : t("discoverModels")}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => void handleConnectionTest(activeModalProvider.id)}
                        disabled={testProvider.isPending || !activeModalProvider.credential.configured}
                        className="rounded-none border-line bg-white text-ink hover:bg-surface"
                      >
                        {testProvider.isPending ? t("testingConnection") : t("testConnection")}
                      </Button>
                    </div>
                    {getTestResult(activeModalProvider) ? (
                      <div className="text-xs">
                        <DeveloperStatusBadge
                          state={
                            getTestResult(activeModalProvider)?.status === "ok"
                              ? "healthy"
                              : getTestResult(activeModalProvider)?.status === "model_list_unavailable" ||
                                  getTestResult(activeModalProvider)?.status === "rate_limited"
                                ? "degraded"
                                : "unavailable"
                          }
                          label={t(`testStatuses.${getTestResult(activeModalProvider)!.status}`)}
                        />
                        {getTestResult(activeModalProvider)?.latencyMs !== null ? (
                          <span className="ml-2 font-mono text-body">
                            {getTestResult(activeModalProvider)!.latencyMs} ms
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {canManageCredentials && activeModalProvider.credential.source === "database" ? (
                  <div className="space-y-2 border-t border-line pt-4">
                    <p className="text-xs font-semibold text-rose-700">{t("dangerZoneLabel")}</p>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => setRemoveTargetProvider(activeModalProvider)}
                      className="rounded-none"
                    >
                      {t("removeKey")}
                    </Button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </ModalDialog>

          {/* Remove Credential Confirmation */}
          <ModalDialog
            open={removeTargetProvider !== null}
            onClose={() => setRemoveTargetProvider(null)}
            title={t("removeKeyTitle", { provider: removeTargetProvider?.name ?? "" })}
            variant="alert"
          >
            <p className="text-[13px] text-body">{t("removeKeyDescription")}</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRemoveTargetProvider(null)}
                className="rounded-none border-line bg-white text-ink hover:bg-surface"
              >
                {t("cancelChanges")}
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => void handleConfirmRemoveCredential()}
                disabled={removeCredential.isPending}
                className="rounded-none"
              >
                {t("confirmRemoveKey")}
              </Button>
            </div>
          </ModalDialog>

          {/* Confirm Provider Switch / Disable AI */}
          <ModalDialog
            open={pendingConfirmAction !== null}
            onClose={() => setPendingConfirmAction(null)}
            title={
              pendingConfirmAction === "disable_ai"
                ? t("confirmDisableTitle")
                : t("confirmSwitchTitle")
            }
            variant="alert"
          >
            <p className="text-[13px] text-body">
              {pendingConfirmAction === "disable_ai"
                ? t("confirmDisableDescription")
                : t("confirmSwitchDescription", {
                    provider: catalog.find((p) => p.id === activeDraft.primaryProvider)?.name ?? activeDraft.primaryProvider,
                  })}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPendingConfirmAction(null)}
                className="rounded-none border-line bg-white text-ink hover:bg-surface"
              >
                {t("cancelChanges")}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setPendingConfirmAction(null);
                  void performSave(activeDraft);
                }}
                className={`rounded-none ${
                  pendingConfirmAction === "disable_ai"
                    ? "bg-rose-700 text-white hover:bg-rose-800"
                    : "bg-ink text-white hover:bg-ink/90"
                }`}
              >
                {pendingConfirmAction === "disable_ai"
                  ? t("confirmDisableAction")
                  : t("confirmSwitchAction")}
              </Button>
            </div>
          </ModalDialog>
        </div>
      )}
    </AdminShellSection>
  );
}
