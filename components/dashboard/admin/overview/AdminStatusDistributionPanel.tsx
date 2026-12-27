"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { useAdminWorkspace } from "@/store/admin-workspace.store";

interface StatusRow {
  label: string;
  count: number;
  color: string;
}

function StatusBars({ heading, rows, total }: { heading: string; rows: StatusRow[]; total: number }) {
  return (
    <div className="space-y-3">
      <h4 className="text-xs font-semibold uppercase tracking-wider text-faint">{heading}</h4>
      <div className="space-y-2.5">
        {rows.map((row) => {
          const pct = total > 0 ? Math.round((row.count / total) * 100) : 0;
          return (
            <div key={row.label} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-sm tracking-wide">
                <span className="font-medium text-ink">{row.label}</span>
                <span className="font-semibold tabular-nums text-body">{row.count} ({pct}%)</span>
              </div>
              <div className="h-2 w-full bg-surface">
                <div className={`h-full ${row.color}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminStatusDistributionPanel() {
  const t = useTranslations("admin.overview.statusDistribution");
  const payments = useAdminWorkspace((s) => s.payments);
  const properties = useAdminWorkspace((s) => s.properties);

  const paymentRows = useMemo<StatusRow[]>(
    () => [
      { label: "Successful", count: payments.filter((p) => p.status === "Successful").length, color: "bg-brand-blue" },
      { label: "Pending", count: payments.filter((p) => p.status === "Pending").length, color: "bg-amber-500" },
      { label: "Failed", count: payments.filter((p) => p.status === "Failed").length, color: "bg-rose-600" },
      { label: "Refunded / Cancelled", count: payments.filter((p) => p.status === "Refunded" || p.status === "Cancelled").length, color: "bg-slate-400" },
    ],
    [payments],
  );

  const verificationRows = useMemo<StatusRow[]>(
    () => [
      { label: "Verified", count: properties.filter((p) => p.verification === "Verified").length, color: "bg-emerald-600" },
      { label: "Pending / Needs Info", count: properties.filter((p) => p.verification === "Pending" || p.verification === "Needs Information").length, color: "bg-amber-500" },
      { label: "Rejected", count: properties.filter((p) => p.verification === "Rejected").length, color: "bg-rose-600" },
    ],
    [properties],
  );

  return (
    <section className="flex h-full flex-col border border-line bg-white shadow-2xs">
      <div className="border-b border-line px-6 py-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("title")}</h3>
        <p className="mt-1.5 text-sm leading-relaxed tracking-wide text-body">{t("subtitle")}</p>
      </div>
      <div className="grid flex-1 grid-cols-1 gap-6 p-6 md:grid-cols-2">
        <StatusBars heading={t("paymentsHeading")} rows={paymentRows} total={payments.length} />
        <StatusBars heading={t("verificationHeading")} rows={verificationRows} total={properties.length} />
      </div>
    </section>
  );
}
