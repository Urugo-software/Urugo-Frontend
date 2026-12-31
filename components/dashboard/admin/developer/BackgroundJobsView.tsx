"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { AdminShellSection } from "@/components/dashboard/admin/shared/AdminShellSection";
import { useDeveloperJobs } from "@/hooks/query/useAdminDeveloper";
import { DeveloperStatusBadge } from "./DeveloperStatusBadge";
import { JobsOutboxTable } from "./JobsOutboxTable";

export function BackgroundJobsView() {
  const t = useTranslations("admin.developerTools.jobs");
  const tStates = useTranslations("admin.developerTools.states");
  const { data, isPending, isError, refetch, isFetching } = useDeveloperJobs();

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
        <div className="border border-rose-200 bg-rose-50 p-6 text-[13px] text-rose-800">{tStates("error")}</div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="border border-line bg-white p-4">
              <span className="text-xs font-semibold text-body">{t("totalRegistered")}</span>
              <p className="mt-2 text-xl font-bold text-ink">{data.summary.totalRegistered}</p>
            </div>
            <div className="border border-line bg-white p-4">
              <span className="text-xs font-semibold text-body">{t("started")}</span>
              <p className="mt-2 text-xl font-bold text-ink">
                {data.summary.startedCount !== null ? data.summary.startedCount : "—"}
              </p>
            </div>
            <div className="border border-line bg-white p-4">
              <span className="text-xs font-semibold text-body">{t("notStarted")}</span>
              <p className="mt-2 text-xl font-bold text-ink">
                {data.summary.notStartedCount !== null ? data.summary.notStartedCount : "—"}
              </p>
            </div>
          </div>

          <div className="border border-line bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-[13px] font-bold text-ink">{t("workersTitle")}</h3>
              <DeveloperStatusBadge
                state={
                  data.registryStatus === "active"
                    ? "ok"
                    : data.registryStatus === "disabled"
                      ? "disabled"
                      : "unknown"
                }
                label={t(
                  data.registryStatus === "active"
                    ? "registryActive"
                    : data.registryStatus === "disabled"
                      ? "registryDisabled"
                      : "registryUnavailable",
                )}
              />
            </div>
            <ul className="mt-3 divide-y divide-line border-t border-line">
              {data.workers.map((w) => {
                const isDisabled = data.registryStatus === "disabled";
                const workerLabel = t.has(`workerNames.${w.name}`) ? t(`workerNames.${w.name}`) : w.name;
                return (
                  <li key={w.name} className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-[13px]">
                    <div className="min-w-0">
                      <p className="font-medium text-ink">{workerLabel}</p>
                      <p className="mt-0.5 text-xs text-body">
                        {w.outboxTable ? w.outboxTable : t("noOutboxTable")}
                        {w.telemetry?.consecutiveErrors
                          ? ` · ${t("consecutiveErrors", { count: w.telemetry.consecutiveErrors })}`
                          : ""}
                        {w.telemetry?.lastErrorName ? ` · ${w.telemetry.lastErrorName}` : ""}
                        {w.telemetry?.lastSuccessAt
                          ? ` · ${t("lastSuccess", { time: new Date(w.telemetry.lastSuccessAt).toLocaleTimeString() })}`
                          : ""}
                      </p>
                    </div>
                    <DeveloperStatusBadge
                      state={
                        isDisabled
                          ? "disabled"
                          : w.telemetry && w.telemetry.consecutiveErrors > 0
                            ? "error"
                            : w.started === true
                              ? "ok"
                              : w.started === false
                                ? "degraded"
                                : "unknown"
                      }
                      label={
                        isDisabled
                          ? t("workerDisabled")
                          : w.telemetry && w.telemetry.consecutiveErrors > 0
                            ? tStates("errorState")
                            : w.started === true
                              ? t("workerStarted")
                              : w.started === false
                                ? t("workerNotStarted")
                                : tStates("unknown")
                      }
                    />
                  </li>
                );
              })}
            </ul>
          </div>

          <JobsOutboxTable outboxes={data.outboxes} />
        </div>
      )}
    </AdminShellSection>
  );
}
