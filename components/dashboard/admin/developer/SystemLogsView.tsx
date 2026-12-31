"use client";

import { useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { AdminShellSection } from "@/components/dashboard/admin/shared/AdminShellSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDeveloperLogs } from "@/hooks/query/useAdminDeveloper";
import { DeveloperStatusBadge } from "./DeveloperStatusBadge";

function levelBadgeState(level: "INFO" | "WARN" | "ERROR") {
  if (level === "ERROR") return "error" as const;
  if (level === "WARN") return "degraded" as const;
  return "ok" as const;
}

export function SystemLogsView() {
  const t = useTranslations("admin.developerTools.logs");
  const tStates = useTranslations("admin.developerTools.states");
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("all");
  const [service, setService] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const { data, isPending, isError, refetch, isFetching } = useDeveloperLogs({
    search,
    level,
    service,
    from: from || undefined,
    to: to || undefined,
    page,
    limit: 25,
  });

  const resetPage = () => setPage(1);

  return (
    <AdminShellSection
      title={t("title")}
      description={t("description")}
      action={
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="rounded-none border-line bg-white text-ink hover:bg-surface"
        >
          <RefreshCw aria-hidden="true" className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
          {t("refresh")}
        </Button>
      }
    >
      {isPending ? (
        <div className="border border-line bg-white p-6 text-[13px] text-body">{tStates("loading")}</div>
      ) : isError || !data ? (
        <p className="py-4 text-[13px] font-medium text-rose-700">{tStates("error")}</p>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 border border-line bg-white p-4 md:grid-cols-5">
            <div className="relative md:col-span-2">
              <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 size-3.5 text-faint" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  resetPage();
                }}
                disabled={!data.configured}
                placeholder={t("searchPlaceholder")}
                className="h-9 rounded-none border-line bg-white pl-8 text-xs text-ink"
              />
            </div>

            <select
              aria-label={t("levelFilterLabel")}
              value={level}
              onChange={(e) => {
                setLevel(e.target.value);
                resetPage();
              }}
              disabled={!data.configured}
              className="h-9 border border-line bg-white px-2.5 text-xs text-ink disabled:bg-surface/60"
            >
              <option value="all">{t("levelAll")}</option>
              <option value="INFO">INFO</option>
              <option value="WARN">WARN</option>
              <option value="ERROR">ERROR</option>
            </select>

            <select
              aria-label={t("serviceFilterLabel")}
              value={service}
              onChange={(e) => {
                setService(e.target.value);
                resetPage();
              }}
              disabled={!data.configured}
              className="h-9 border border-line bg-white px-2.5 text-xs text-ink disabled:bg-surface/60"
            >
              <option value="all">{t("serviceAll")}</option>
              {(data.availableServices ?? []).map((svc) => (
                <option key={svc} value={svc}>
                  {svc}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <input
                type="date"
                aria-label={t("fromDateLabel")}
                value={from}
                onChange={(e) => {
                  setFrom(e.target.value);
                  resetPage();
                }}
                disabled={!data.configured}
                className="h-9 w-full border border-line bg-white px-2 text-xs text-ink disabled:bg-surface/60"
              />
              <input
                type="date"
                aria-label={t("toDateLabel")}
                value={to}
                onChange={(e) => {
                  setTo(e.target.value);
                  resetPage();
                }}
                disabled={!data.configured}
                className="h-9 w-full border border-line bg-white px-2 text-xs text-ink disabled:bg-surface/60"
              />
            </div>
          </div>

          {!data.configured ? (
            <div className="border border-line bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[13px] font-bold text-ink">{t("storeStatusTitle")}</h3>
                <DeveloperStatusBadge state="unconfigured" label={tStates("unconfigured")} />
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-body">{t("unconfiguredBody")}</p>
              <p className="mt-2 text-xs text-body">{t("redactionNotice")}</p>
            </div>
          ) : data.entries.length === 0 ? (
            <div className="border border-line bg-white p-6 text-center text-[13px] text-body">
              {t("emptyLogs")}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto border border-line bg-white">
                <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                  <thead className="border-b border-line bg-surface/60 font-semibold text-body">
                    <tr>
                      <th className="px-4 py-3">{t("colTime")}</th>
                      <th className="px-4 py-3">{t("colLevel")}</th>
                      <th className="px-4 py-3">{t("colService")}</th>
                      <th className="px-4 py-3">{t("colRequestId")}</th>
                      <th className="px-4 py-3">{t("colMessage")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.entries.map((entry) => (
                      <tr key={entry.id} className="align-top">
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-body">
                          {new Date(entry.createdAt).toLocaleString()}
                        </td>
                        <td className="px-4 py-3">
                          <DeveloperStatusBadge state={levelBadgeState(entry.level)} label={entry.level} />
                        </td>
                        <td className="px-4 py-3 font-mono text-ink">{entry.service}</td>
                        <td className="px-4 py-3 font-mono text-body">{entry.requestId ?? "—"}</td>
                        <td className="px-4 py-3 text-ink">{entry.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between gap-3 text-xs text-body">
                <span>
                  {t("paginationSummary", {
                    page: data.pagination.page,
                    totalPages: Math.max(1, data.pagination.totalPages),
                    total: data.pagination.total,
                  })}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-none border-line bg-white text-ink hover:bg-surface"
                  >
                    {t("previous")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page >= data.pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-none border-line bg-white text-ink hover:bg-surface"
                  >
                    {t("next")}
                  </Button>
                </div>
              </div>
              <p className="text-xs text-body">{t("redactionNotice")}</p>
            </>
          )}
        </div>
      )}
    </AdminShellSection>
  );
}
