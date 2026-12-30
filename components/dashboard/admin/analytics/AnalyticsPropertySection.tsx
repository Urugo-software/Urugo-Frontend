"use client";

import { useLocale, useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ApiAdminAnalyticsReportDto } from "@/lib/api/admin-platform.api";

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "#059669",
  AVAILABLE: "#059669",
  OCCUPIED: "#0d9488",
  RESERVED: "#7c3aed",
  PENDING_APPROVAL: "#d97706",
  PAUSED: "#d97706",
  MAINTENANCE: "#ea580c",
  OFF_MARKET: "#64748b",
  REMOVED: "#e11d48",
  REJECTED: "#e11d48",
  DRAFT: "#94a3b8",
};

export function AnalyticsPropertySection({ report }: { report: ApiAdminAnalyticsReportDto }) {
  const t = useTranslations("admin.analyticsReport");
  const locale = useLocale();
  const { propertyPerformance: pp } = report;
  const chartData = pp.byMonth.map((m) => ({
    label: new Intl.DateTimeFormat(locale === "rw" ? "rw-RW" : "en-US", { month: "short", year: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(m.billingYear, m.billingMonth - 1, 1))) + (m.isMonthToDate ? "*" : ""),
    count: m.count,
  }));
  const modTotal = Math.max(1, pp.totalEligible);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("propertyGrowthTitle")}</h3>
          <p className="mt-1 text-xs text-body">{t("propertyGrowthDesc", { active: pp.activeVisible, total: pp.totalEligible })}</p>
        </div>
        <div className="p-5">
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: 6, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} label={{ value: t("axisMonth"), position: "insideBottom", offset: -12, style: { fontSize: 11, fill: "#64748b" } }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} width={44} label={{ value: t("axisCount"), angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "#64748b" } }} />
                <Tooltip contentStyle={{ borderRadius: 0, borderColor: "#cbd5e1", fontSize: 12 }} />
                <Bar dataKey="count" name={t("newProperties")} fill="#059669" maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("propertyStatusTitle")}</h3>
          <p className="mt-1 text-xs text-body">{t("snapshotNote")}</p>
        </div>
        <div className="space-y-3 p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">{t("moderationStatusGroup")}</p>
          {pp.byModerationStatus.map((row) => {
            const pct = Math.round((row.count / modTotal) * 100);
            const color = STATUS_COLORS[row.status] ?? "#64748b";
            return (
              <div key={`mod-${row.status}`} className="space-y-1">
                <div className="flex justify-between text-xs"><span className="font-semibold text-ink">{row.status}</span><span className="tabular-nums text-body">{row.count} ({pct}%)</span></div>
                <div className="h-2 w-full bg-surface"><div className="h-full" style={{ width: `${Math.max(3, pct)}%`, backgroundColor: color }} /></div>
              </div>
            );
          })}
          <p className="pt-2 text-[11px] font-semibold uppercase tracking-wider text-faint">{t("lifecycleStatusGroup")}</p>
          {pp.byStatus.map((row) => {
            const pct = Math.round((row.count / modTotal) * 100);
            const color = STATUS_COLORS[row.status] ?? "#64748b";
            return (
              <div key={`st-${row.status}`} className="space-y-1">
                <div className="flex justify-between text-xs"><span className="font-semibold text-ink">{row.status}</span><span className="tabular-nums text-body">{row.count} ({pct}%)</span></div>
                <div className="h-2 w-full bg-surface"><div className="h-full" style={{ width: `${Math.max(3, pct)}%`, backgroundColor: color }} /></div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
