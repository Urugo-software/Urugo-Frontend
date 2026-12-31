"use client";

import { useState } from "react";
import { RefreshCw, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { AdminShellSection } from "@/components/dashboard/admin/shared/AdminShellSection";
import { useDeveloperLogs } from "@/hooks/query/useAdminDeveloper";
import { DeveloperStatusBadge } from "./DeveloperStatusBadge";

export function SystemLogsView() {
  const t = useTranslations("admin.developerTools.logs");
  const tStates = useTranslations("admin.developerTools.states");
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("all");
  const [date, setDate] = useState("");
  const { data, isPending, isError, refetch, isFetching } = useDeveloperLogs(1, 25);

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
        <div className="space-y-4">
          <div className="flex flex-col gap-3 border border-line bg-white p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2 size-3.5 text-faint" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                disabled={!data.configured}
                placeholder={t("searchPlaceholder")}
                className="h-8 w-full border border-line bg-white pl-8 pr-3 text-[13px] text-ink disabled:bg-surface/60"
              />
            </div>
            <select
              aria-label={t("levelFilterLabel")}
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              disabled={!data.configured}
              className="h-8 border border-line bg-white px-2.5 text-[13px] text-ink disabled:bg-surface/60"
            >
              <option value="all">{t("levelAll")}</option>
              <option value="info">INFO</option>
              <option value="warn">WARN</option>
              <option value="error">ERROR</option>
            </select>
            <input
              type="date"
              aria-label={t("dateFilterLabel")}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              disabled={!data.configured}
              className="h-8 border border-line bg-white px-2.5 text-[13px] text-ink disabled:bg-surface/60"
            />
          </div>

          <div className="border border-line bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-bold text-ink">{t("storeStatusTitle")}</h3>
              <DeveloperStatusBadge
                state={data.configured ? "configured" : "unconfigured"}
                label={tStates(data.configured ? "configured" : "unconfigured")}
              />
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-body">{t("unconfiguredBody")}</p>
            <p className="mt-2 text-xs text-body">{t("redactionNotice")}</p>
          </div>
        </div>
      )}
    </AdminShellSection>
  );
}
