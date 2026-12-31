"use client";

import { useTranslations } from "next-intl";
import type { DeveloperOutboxSummaryRow } from "@/lib/api/admin-developer.api";
import { DeveloperStatusBadge } from "./DeveloperStatusBadge";

export function JobsOutboxTable({ outboxes }: { outboxes: DeveloperOutboxSummaryRow[] }) {
  const t = useTranslations("admin.developerTools.jobs");
  const tStates = useTranslations("admin.developerTools.states");

  return (
    <div className="border border-line bg-white p-4">
      <h3 className="text-[13px] font-bold text-ink">{t("outboxTitle")}</h3>
      <p className="mt-1 text-xs text-body">{t("outboxSubtitle")}</p>
      <div className="mt-3 overflow-x-auto border-t border-line">
        <table className="w-full min-w-[560px] text-left text-[13px]">
          <thead>
            <tr className="border-b border-line text-xs text-body">
              <th className="py-2 pr-3 font-semibold">{t("tableCol")}</th>
              <th className="py-2 pr-3 font-semibold">{t("workerCol")}</th>
              <th className="py-2 pr-3 font-semibold">{t("statusCol")}</th>
              <th className="py-2 pr-3 font-semibold">{t("totalCol")}</th>
              <th className="py-2 pr-3 font-semibold">{t("expiredLeasesCol")}</th>
              <th className="py-2 font-semibold">{t("breakdownCol")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {outboxes.map((row) => (
              <tr key={row.table}>
                <td className="py-2 pr-3 font-ibm text-[13px] text-ink">{row.table}</td>
                <td className="py-2 pr-3 text-[13px] text-body">
                  {t.has(`workerNames.${row.worker}`) ? t(`workerNames.${row.worker}`) : row.worker}
                </td>
                <td className="py-2 pr-3">
                  <DeveloperStatusBadge
                    state={row.available ? "ok" : "unknown"}
                    label={tStates(row.available ? "ok" : "unknown")}
                  />
                </td>
                <td className="py-2 pr-3 font-semibold text-ink">{row.available ? row.total : "—"}</td>
                <td className="py-2 pr-3 font-semibold text-ink">
                  {row.available && row.expiredLeaseCount !== null ? row.expiredLeaseCount : "—"}
                </td>
                <td className="py-2 text-xs text-body">
                  {row.available
                    ? Object.entries(row.countsByStatus).length > 0
                      ? Object.entries(row.countsByStatus)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(" · ")
                      : t("emptyOutbox")
                    : t("unavailable")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
