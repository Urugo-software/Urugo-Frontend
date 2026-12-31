"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { AdminShellSection } from "@/components/dashboard/admin/shared/AdminShellSection";
import { useDeveloperDatabase } from "@/hooks/query/useAdminDeveloper";
import { DeveloperStatusBadge } from "./DeveloperStatusBadge";

function badgeLabel(state: string, tStates: (k: string) => string): string {
  return state === "error" ? tStates("errorState") : tStates(state);
}

export function DatabaseOverviewView() {
  const t = useTranslations("admin.developerTools.database");
  const tStates = useTranslations("admin.developerTools.states");
  const { data, isPending, isError, refetch, isFetching } = useDeveloperDatabase();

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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-body">{t("connectivity")}</span>
                <DeveloperStatusBadge
                  state={data.connected ? "ok" : "error"}
                  label={badgeLabel(data.connected ? "ok" : "error", tStates)}
                />
              </div>
              <p className="mt-3 text-[13px] font-semibold text-ink">{data.provider}</p>
              <p className="mt-1 text-xs text-body">{data.serverVersion ?? t("unavailable")}</p>
            </div>

            <div className="border border-line bg-white p-4">
              <span className="text-xs font-semibold text-body">{t("environment")}</span>
              <p className="mt-3 text-[13px] font-semibold uppercase text-ink">{data.environment}</p>
              <p className="mt-1 text-xs text-body">{t("readOnlyNote")}</p>
            </div>

            <div className="border border-line bg-white p-4">
              <span className="text-xs font-semibold text-body">{t("appliedMigrations")}</span>
              <p className="mt-3 text-xl font-bold text-ink">{data.migrations.appliedCount ?? "—"}</p>
              <p className="mt-1 text-xs text-body">
                {t("localMigrations", { count: data.migrations.localMigrationCount ?? 0 })}
              </p>
            </div>

            <div className="border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-body">{t("migrationHealth")}</span>
                <DeveloperStatusBadge
                  state={data.migrations.health}
                  label={badgeLabel(data.migrations.health, tStates)}
                />
              </div>
              <p className="mt-3 text-[13px] font-semibold text-ink">
                {t("pendingCount", { count: data.migrations.pendingCount ?? 0 })}
              </p>
              <p className="mt-1 text-xs text-body">
                {t("failedCount", { count: data.migrations.failedCount ?? 0 })}
              </p>
            </div>
          </div>

          <div className="border border-line bg-white p-4">
            <h3 className="text-[13px] font-bold text-ink">{t("detailsTitle")}</h3>
            <dl className="mt-3 divide-y divide-line border-t border-line text-[13px]">
              <div className="flex items-center justify-between py-2">
                <dt className="text-body">{t("publicTables")}</dt>
                <dd className="font-semibold text-ink">{data.publicTableCount ?? "—"}</dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-body">{t("databaseSize")}</dt>
                <dd className="font-semibold text-ink">
                  {data.databaseSizeBytes !== null
                    ? `${(data.databaseSizeBytes / (1024 * 1024)).toFixed(2)} MB`
                    : t("unavailable")}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-body">{t("serverConnections")}</dt>
                <dd className="text-xs font-semibold text-ink">
                  {data.serverConnections
                    ? t("serverConnectionsSummary", data.serverConnections)
                    : t("unavailable")}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-body">{t("rolledBackMigrations")}</dt>
                <dd className="font-semibold text-ink">{data.migrations.rolledBackCount ?? "—"}</dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-body">{t("securityNoticeLabel")}</dt>
                <dd className="text-xs text-body">{t("securityNoticeValue")}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </AdminShellSection>
  );
}
