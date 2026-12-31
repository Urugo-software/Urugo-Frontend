"use client";

import { useState } from "react";
import { ExternalLink, RefreshCw, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { AdminShellSection } from "@/components/dashboard/admin/shared/AdminShellSection";
import { useDeveloperErrors } from "@/hooks/query/useAdminDeveloper";
import { DeveloperStatusBadge } from "./DeveloperStatusBadge";

function levelBadgeState(level: string): "error" | "degraded" | "unknown" {
  if (level === "fatal" || level === "error") return "error";
  if (level === "warning") return "degraded";
  return "unknown";
}

export function ErrorMonitoringView() {
  const t = useTranslations("admin.developerTools.errors");
  const tStates = useTranslations("admin.developerTools.states");
  const [query, setQuery] = useState("");
  const [severity, setSeverity] = useState("all");
  const { data, isPending, isError, refetch, isFetching } = useDeveloperErrors({
    level: severity,
    search: query,
    limit: 25,
  });
  const frontendConfigured = Boolean(process.env.NEXT_PUBLIC_SENTRY_DSN?.trim());
  const backendConfigured = data?.projects.backend.configured ?? false;
  const apiAccessConfigured = data?.apiAccessConfigured ?? false;
  const bothConfigured = frontendConfigured && backendConfigured;
  const someConfigured = frontendConfigured || backendConfigured;
  const liveIssuesConfigured = apiAccessConfigured && someConfigured;
  const hasLiveStats = data?.apiStatus === "ok" && data.summary !== null;
  const frontendSlug = data?.projects.frontend.slug ?? "urugo-frontend";
  const backendSlug = data?.projects.backend.slug ?? "node-express";
  const frontendIssueCount = hasLiveStats
    ? data.issues.filter((i) => i.projectSlug === frontendSlug).length
    : null;
  const backendIssueCount = hasLiveStats
    ? data.issues.filter((i) => i.projectSlug === backendSlug).length
    : null;
  const retrievedIssueCount = hasLiveStats ? data.summary!.total : null;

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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="border border-line bg-white px-6 py-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-body">{t("frontendProject")}</span>
                <DeveloperStatusBadge
                  state={frontendConfigured ? "configured" : "unconfigured"}
                  label={tStates(frontendConfigured ? "configured" : "unconfigured")}
                />
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums text-ink">
                {frontendIssueCount !== null ? frontendIssueCount : "—"}
              </p>
            </div>

            <div className="border border-line bg-white px-6 py-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-body">{t("backendProject")}</span>
                <DeveloperStatusBadge
                  state={backendConfigured ? "configured" : "unconfigured"}
                  label={tStates(backendConfigured ? "configured" : "unconfigured")}
                />
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums text-ink">
                {backendIssueCount !== null ? backendIssueCount : "—"}
              </p>
            </div>

            <div className="border border-line bg-white px-6 py-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-body">{t("apiAccess")}</span>
                <DeveloperStatusBadge
                  state={apiAccessConfigured ? "configured" : "unconfigured"}
                  label={tStates(apiAccessConfigured ? "configured" : "unconfigured")}
                />
              </div>
              <p className="mt-3 text-2xl font-bold tabular-nums text-ink">
                {retrievedIssueCount !== null ? retrievedIssueCount : "—"}
              </p>
            </div>
          </div>

          <div className="border border-line bg-white p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-sm">
                <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2 size-3.5 text-faint" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={!liveIssuesConfigured}
                  placeholder={t("searchPlaceholder")}
                  className="h-8 w-full border border-line bg-white pl-8 pr-3 text-[13px] text-ink disabled:bg-surface/60"
                />
              </div>
              <select
                aria-label={t("severityFilterLabel")}
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                disabled={!liveIssuesConfigured}
                className="h-8 border border-line bg-white px-2.5 text-[13px] text-ink disabled:bg-surface/60"
              >
                <option value="all">{t("severityAll")}</option>
                <option value="error">{t("severityError")}</option>
                <option value="warning">{t("severityWarning")}</option>
                <option value="fatal">{t("severityFatal")}</option>
              </select>
            </div>

            {!someConfigured ? (
              <div className="mt-4 space-y-1.5 pt-2">
                <h3 className="text-[13px] font-semibold text-faint">{t("unconfiguredTitle")}</h3>
                <p className="text-[13px] leading-relaxed text-body">{t("unconfiguredBody")}</p>
                <p className="text-xs text-body">{t("freePlanLimits")}</p>
              </div>
            ) : !bothConfigured ? (
              <div className="mt-4 space-y-2 pt-2">
                <div>
                  <h3 className="text-[13px] font-semibold text-amber-700">{t("sdkPartialTitle")}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-body">
                    {t(frontendConfigured ? "sdkPartialFrontendOnly" : "sdkPartialBackendOnly")}
                  </p>
                </div>
                {!apiAccessConfigured ? (
                  <p className="text-[13px] text-body">{t("apiAccessMissingNotice")}</p>
                ) : null}
                <p className="text-xs text-body">{t("freePlanLimits")}</p>
              </div>
            ) : !apiAccessConfigured ? (
              <div className="mt-4 space-y-2 pt-2">
                <div>
                  <h3 className="text-[13px] font-semibold text-success">{t("sdkConfiguredTitle")}</h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-body">{t("sdkConfiguredBody")}</p>
                </div>
                <p className="text-[13px] text-body">{t("apiAccessMissingNotice")}</p>
                <p className="text-xs text-body">{t("freePlanLimits")}</p>
              </div>
            ) : data.apiStatus !== "ok" ? (
              <div className="mt-4 space-y-1.5 pt-2">
                <h3 className="text-[13px] font-semibold text-rose-700">{t("apiFailureTitle")}</h3>
                <p className="text-[13px] text-rose-700">{t(`apiStatusMessages.${data.apiStatus}`)}</p>
                <p className="text-xs text-body">{t("sdkStillActiveNote")}</p>
              </div>
            ) : data.issues.length === 0 ? (
              <p className="mt-4 pt-2 text-[13px] text-body">{t("noErrors")}</p>
            ) : (
              <div className="mt-4 space-y-3">
                <p className="text-xs font-semibold text-body">
                  {t("issuesTotal", { count: data.summary?.total ?? data.issues.length })}
                </p>
                <div className="overflow-x-auto border border-line">
                  <table className="w-full min-w-[680px] text-left text-[13px]">
                    <thead className="border-b border-line bg-surface/50 text-xs text-body">
                      <tr>
                        <th className="px-3 py-2 font-semibold">{t("colIssue")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colLevel")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colProject")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colEvents")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colFirstSeen")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colLastSeen")}</th>
                        <th className="px-3 py-2 font-semibold">{t("colLink")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {data.issues.map((issue) => (
                        <tr key={issue.id} className="hover:bg-surface/30">
                          <td className="px-3 py-2.5">
                            <p className="font-medium text-ink">{issue.title}</p>
                            {issue.culprit ? (
                              <p className="mt-0.5 font-mono text-[11px] text-body">{issue.culprit}</p>
                            ) : null}
                          </td>
                          <td className="px-3 py-2.5">
                            <DeveloperStatusBadge state={levelBadgeState(issue.level)} label={issue.level} />
                          </td>
                          <td className="px-3 py-2.5 font-mono text-xs text-body">{issue.projectSlug}</td>
                          <td className="px-3 py-2.5 font-semibold text-ink">{issue.count}</td>
                          <td className="px-3 py-2.5 text-xs text-body">
                            {issue.firstSeen ? new Date(issue.firstSeen).toLocaleString() : "—"}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-body">
                            {issue.lastSeen ? new Date(issue.lastSeen).toLocaleString() : "—"}
                          </td>
                          <td className="px-3 py-2.5">
                            {issue.url ? (
                              <a
                                href={issue.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-ink underline hover:text-body"
                              >
                                {t("openInSentry")}
                                <ExternalLink aria-hidden="true" className="size-3" />
                              </a>
                            ) : (
                              <span className="text-xs text-faint">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-body">{t("incidentTrackingTitle")}</span>
                <DeveloperStatusBadge state="unconfigured" label={tStates("unconfigured")} />
              </div>
              <p className="mt-2 text-[13px] text-body">{t("noIncidents")}</p>
            </div>
            <div className="border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-body">{t("frontendUptimeTitle")}</span>
                <DeveloperStatusBadge state="unknown" label={tStates("unknown")} />
              </div>
              <p className="mt-2 text-[13px] text-body">{t("frontendUptimeHint")}</p>
            </div>
          </div>
        </div>
      )}
    </AdminShellSection>
  );
}
