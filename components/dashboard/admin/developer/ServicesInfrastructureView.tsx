"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { AdminShellSection } from "@/components/dashboard/admin/shared/AdminShellSection";
import { useDeveloperServices } from "@/hooks/query/useAdminDeveloper";
import { DeveloperStatusBadge } from "./DeveloperStatusBadge";

export function ServicesInfrastructureView() {
  const t = useTranslations("admin.developerTools.services");
  const tStates = useTranslations("admin.developerTools.states");
  const { data, isPending, isError, refetch, isFetching } = useDeveloperServices();

  const formatMetadataValue = (value: string): string => {
    if (t.has(`metadataValues.${value}`)) return t(`metadataValues.${value}`);
    return value;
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
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="border border-line bg-white p-4">
              <span className="text-xs font-semibold text-body">{t("summaryTotal")}</span>
              <p className="mt-2 text-lg font-bold text-ink">{data.summary.total}</p>
            </div>
            <div className="border border-line bg-white p-4">
              <span className="text-xs font-semibold text-body">{t("summaryConfigured")}</span>
              <p className="mt-2 text-lg font-bold text-emerald-700">{data.summary.configuredCount}</p>
            </div>
            <div className="border border-line bg-white p-4">
              <span className="text-xs font-semibold text-body">{t("summaryUnconfigured")}</span>
              <p className="mt-2 text-lg font-bold text-body">{data.summary.unconfiguredCount}</p>
            </div>
            <div className="border border-line bg-white p-4">
              <span className="text-xs font-semibold text-body">{t("summaryHealthy")}</span>
              <p className="mt-2 text-lg font-bold text-emerald-700">{data.summary.healthyCount}</p>
            </div>
          </div>

          <p className="text-xs text-body">{t("availabilityNotice")}</p>

          <div className="overflow-x-auto border border-line bg-white">
            <table className="w-full min-w-[780px] border-collapse text-left text-[13px]">
              <thead className="border-b border-line bg-surface/60 text-xs font-semibold text-body">
                <tr>
                  <th className="px-4 py-3">{t("colService")}</th>
                  <th className="px-4 py-3">{t("colCategory")}</th>
                  <th className="px-4 py-3">{t("colConfiguration")}</th>
                  <th className="px-4 py-3">{t("colAvailability")}</th>
                  <th className="px-4 py-3">{t("colMetadata")}</th>
                  <th className="px-4 py-3">{t("colPurpose")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.services.map((service) => (
                  <tr key={service.key} className="align-top">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{service.name}</p>
                      {service.required ? (
                        <p className="mt-0.5 text-xs text-body">{t("required")}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium uppercase tracking-wide text-body">
                      {t(`categories.${service.category}`)}
                    </td>
                    <td className="px-4 py-3">
                      <DeveloperStatusBadge
                        state={service.configured ? "configured" : "unconfigured"}
                        label={tStates(service.configured ? "configured" : "unconfigured")}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <DeveloperStatusBadge
                        state={service.availability}
                        label={tStates(service.availability)}
                      />
                      {service.latencyMs !== null ? (
                        <p className="mt-0.5 font-mono text-xs text-body">{service.latencyMs} ms</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      {service.metadata.length > 0 ? (
                        <ul className="space-y-0.5 text-xs text-body">
                          {service.metadata.map((item) => (
                            <li key={`${service.key}-${item.key}`}>
                              <span className="font-medium text-ink">
                                {t.has(`metadataLabels.${item.key}`) ? t(`metadataLabels.${item.key}`) : item.key}:
                              </span>{" "}
                              <span className="font-mono">{formatMetadataValue(item.value)}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-xs text-body">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-body">
                      <p>{t.has(`purposes.${service.key}`) ? t(`purposes.${service.key}`) : service.key}</p>
                      {service.noteKey && t.has(`notes.${service.noteKey}`) ? (
                        <p className="mt-1 text-body/80">{t(`notes.${service.noteKey}`)}</p>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-body">
            {t("lastChecked", { time: new Date(data.checkedAt).toLocaleString() })}
          </p>
        </div>
      )}
    </AdminShellSection>
  );
}
