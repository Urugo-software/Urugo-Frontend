"use client";

import { useLocale, useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ApiAdminAnalyticsReportDto } from "@/lib/api/admin-platform.api";

const LEASE_COLORS: Record<string, string> = {
  ACTIVE: "#059669",
  PENDING: "#d97706",
  GRACE_PERIOD: "#ea580c",
  INACTIVE: "#64748b",
  EXPIRED: "#7c3aed",
  TERMINATED: "#e11d48",
};

export function AnalyticsLeaseSection({ report }: { report: ApiAdminAnalyticsReportDto }) {
  const t = useTranslations("admin.analyticsReport");
  const locale = useLocale();
  const { leasePerformance: lp } = report;
  const chartData = lp.byMonth.map((m) => ({
    label: new Intl.DateTimeFormat(locale === "rw" ? "rw-RW" : "en-US", { month: "short", year: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(m.billingYear, m.billingMonth - 1, 1))) + (m.isMonthToDate ? "*" : ""),
    count: m.count,
  }));
  const total = Math.max(1, lp.byStatus.reduce((s, r) => s + r.count, 0));

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("leaseGrowthTitle")}</h3>
          <p className="mt-1 text-xs text-body">{t("leaseGrowthDesc")}</p>
        </div>
        <div className="p-5">
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: 6, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} label={{ value: t("axisMonth"), position: "insideBottom", offset: -12, style: { fontSize: 11, fill: "#64748b" } }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} width={44} label={{ value: t("axisCount"), angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "#64748b" } }} />
                <Tooltip contentStyle={{ borderRadius: 0, borderColor: "#cbd5e1", fontSize: 12 }} />
                <Bar dataKey="count" name={t("newLeases")} fill="#7c3aed" maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("leaseStatusTitle")}</h3>
          <p className="mt-1 text-xs text-body">{t("snapshotNote")}</p>
        </div>
        <div className="space-y-3 p-5">
          {lp.byStatus.map((row) => {
            const pct = Math.round((row.count / total) * 100);
            const color = LEASE_COLORS[row.status] ?? "#64748b";
            return (
              <div key={row.status} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-ink">{row.status}</span>
                  <span className="tabular-nums text-body">{row.count} ({pct}%)</span>
                </div>
                <div className="h-2 w-full bg-surface">
                  <div className="h-full" style={{ width: `${Math.max(3, pct)}%`, backgroundColor: color }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
