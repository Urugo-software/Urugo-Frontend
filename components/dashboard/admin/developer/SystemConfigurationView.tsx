"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { AdminShellSection } from "@/components/dashboard/admin/shared/AdminShellSection";
import { useDeveloperConfiguration } from "@/hooks/query/useAdminDeveloper";
import { DeveloperStatusBadge } from "./DeveloperStatusBadge";

export function SystemConfigurationView() {
  const t = useTranslations("admin.developerTools.configuration");
  const tStates = useTranslations("admin.developerTools.states");
  const { data, isPending, isError, refetch, isFetching } = useDeveloperConfiguration();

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
              <span className="text-xs font-semibold text-body">{t("environment")}</span>
              <p className="mt-2 text-[13px] font-bold uppercase text-ink">{data.environment}</p>
            </div>
            <div className="border border-line bg-white p-4">
              <span className="text-xs font-semibold text-body">{t("appVersion")}</span>
              <p className="mt-2 font-mono text-[13px] font-bold text-ink">{data.appVersion}</p>
              <p className="mt-1 font-mono text-[11px] text-body">
                {t("releaseCommit")}: {data.releaseCommitSha ?? t("unavailable")}
              </p>
            </div>
            <div className="border border-line bg-white p-4">
              <span className="text-xs font-semibold text-body">{t("runtime")}</span>
              <p className="mt-2 font-mono text-[13px] font-bold text-ink">{data.nodeVersion}</p>
            </div>
            <div className="border border-line bg-white p-4">
              <span className="text-xs font-semibold text-body">{t("mailTransport")}</span>
              <p className="mt-2 text-[13px] font-bold uppercase text-ink">{data.mailTransportMode}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="border border-line bg-white p-4">
              <h3 className="text-[13px] font-bold text-ink">{t("integrationsTitle")}</h3>
              <ul className="mt-3 divide-y divide-line border-t border-line">
                {data.integrations.map((item) => (
                  <li key={item.key} className="flex items-center justify-between gap-2 py-2 text-[13px]">
                    <span className="text-ink">{item.label}</span>
                    <DeveloperStatusBadge
                      state={item.configured ? "configured" : "unconfigured"}
                      label={tStates(item.configured ? "configured" : "unconfigured")}
                    />
                  </li>
                ))}
              </ul>
            </div>

            <div className="border border-line bg-white p-4">
              <h3 className="text-[13px] font-bold text-ink">{t("featureFlagsTitle")}</h3>
              <ul className="mt-3 divide-y divide-line border-t border-line">
                {data.featureFlags.map((flag) => (
                  <li key={flag.key} className="flex items-center justify-between gap-2 py-2 text-[13px]">
                    <span className="font-mono text-xs text-ink">{flag.key}</span>
                    <DeveloperStatusBadge
                      state={flag.enabled ? "ok" : "unknown"}
                      label={tStates(flag.enabled ? "enabled" : "disabled")}
                    />
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-body">{t("noSecretsNote")}</p>
            </div>
          </div>
        </div>
      )}
    </AdminShellSection>
  );
}
