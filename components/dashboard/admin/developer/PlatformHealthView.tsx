"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { AdminShellSection } from "@/components/dashboard/admin/shared/AdminShellSection";
import { useDeveloperHealth } from "@/hooks/query/useAdminDeveloper";
import { DeveloperStatusBadge } from "./DeveloperStatusBadge";

function formatUptime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return `${hrs}h ${mins}m ${secs}s`;
}

function badgeLabel(state: string, tStates: (k: string) => string): string {
  return state === "error" ? tStates("errorState") : tStates(state);
}

export function PlatformHealthView() {
  const t = useTranslations("admin.developerTools.health");
  const tJobs = useTranslations("admin.developerTools.jobs");
  const tStates = useTranslations("admin.developerTools.states");
  const { data, isPending, isError, refetch, isFetching } = useDeveloperHealth();

  const workerStatusLabel = (status: string, registryStatus: string): string => {
    if (registryStatus === "disabled") return tJobs("workerDisabled");
    return badgeLabel(status, tStates);
  };

  return (
    <AdminShellSection
      title={t("title")}
      description={t("description")}
      action={
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex h-8 items-center gap-1.5 border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-surface disabled:opacity-60"
        >
          <RefreshCw aria-hidden="true" className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
          {t("refresh")}
        </button>
      }
    >
      {isPending ? (
        <div className="border border-line bg-white p-6 text-[13px] text-body">{tStates("loading")}</div>
      ) : isError || !data ? (
        <p className="py-4 text-[13px] font-medium text-rose-700">{tStates("error")}</p>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-body">{t("backendApi")}</span>
                <DeveloperStatusBadge state={data.backendApi.status} label={badgeLabel(data.backendApi.status, tStates)} />
              </div>
              <p className="mt-3 text-[13px] font-semibold text-ink">{t("uptime")}: {formatUptime(data.backendApi.uptimeSeconds)}</p>
              <p className="mt-1 text-xs text-body">{data.backendApi.nodeVersion}</p>
            </div>

            <div className="border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-body">{t("database")}</span>
                <DeveloperStatusBadge state={data.database.status} label={badgeLabel(data.database.status, tStates)} />
              </div>
              <p className="mt-3 text-[13px] font-semibold text-ink">
                {data.database.latencyMs !== null ? `${data.database.latencyMs} ms` : t("unavailable")}
              </p>
              <p className="mt-1 text-xs text-body">{t("pingLatency")}</p>
            </div>

            <div className="border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-body">{t("frontend")}</span>
                <DeveloperStatusBadge state="unknown" label={tStates("unknown")} />
              </div>
              <p className="mt-3 text-[13px] text-body">{t("frontendHint")}</p>
            </div>

            <div className="border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-body">{t("backgroundJobs")}</span>
                <DeveloperStatusBadge
                  state={data.backgroundJobs.status}
                  label={workerStatusLabel(data.backgroundJobs.status, data.backgroundJobs.registryStatus)}
                />
              </div>
              <p className="mt-3 text-[13px] text-body">
                {data.backgroundJobs.registryStatus === "disabled"
                  ? t("registeredWorkers", { count: data.backgroundJobs.totalRegistered })
                  : data.backgroundJobs.startedCount !== null
                    ? `${data.backgroundJobs.startedCount} / ${data.backgroundJobs.totalRegistered}`
                    : t("registeredWorkers", { count: data.backgroundJobs.totalRegistered })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="border border-line bg-white p-4">
              <h3 className="text-[13px] font-bold text-ink">{t("workerGroupsTitle")}</h3>
              <ul className="mt-3 divide-y divide-line border-t border-line">
                {data.backgroundJobs.registeredGroups.map((group) => (
                  <li key={group} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-[13px]">
                    <span className="font-medium text-ink">
                      {tJobs.has(`workerNames.${group}`) ? tJobs(`workerNames.${group}`) : group}
                    </span>
                    <DeveloperStatusBadge
                      state={data.backgroundJobs.status}
                      label={workerStatusLabel(data.backgroundJobs.status, data.backgroundJobs.registryStatus)}
                    />
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-line bg-white p-4">
              <h3 className="text-[13px] font-bold text-ink">{t("incidentsTitle")}</h3>
              <p className="mt-3 text-[13px] text-body">{t("noIncidents")}</p>
              <p className="mt-3 text-xs text-body">
                {t("lastChecked", { time: new Date(data.checkedAt).toLocaleString() })}
              </p>
            </div>
          </div>
        </div>
      )}
    </AdminShellSection>
  );
}
