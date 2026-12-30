"use client";

import { useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ApiAdminAnalyticsDto } from "@/lib/api/admin-platform.api";

const ACTIVITY_COLORS = ["#0d9488", "#059669", "#7c3aed", "#d97706", "#e11d48"];

export function AdminLiveActivityChart({ analytics }: { analytics: ApiAdminAnalyticsDto }) {
  const tL = useTranslations("admin.live");
  const data = [
    { name: tL("newUsers"), value: analytics.usersCreated },
    { name: tL("newProperties"), value: analytics.propertiesCreated },
    { name: tL("newLeases"), value: analytics.leasesCreated },
    { name: tL("moderationReports"), value: analytics.moderationReportsCreated },
    { name: tL("debtReports"), value: analytics.debtReportsCreated },
  ];

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tL("withinWindow")}</h3>
        <span className="text-[11px] tabular-nums text-body">
          {new Date(analytics.periodStart).toLocaleDateString()} – {new Date(analytics.periodEnd).toLocaleDateString()}
        </span>
      </div>
      <div className="p-5">
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: 6, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} label={{ value: tL("activityCategory"), position: "insideBottom", offset: -12, style: { fontSize: 11, fill: "#64748b" } }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} width={44} label={{ value: tL("countLabel"), angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "#64748b" } }} />
              <Tooltip formatter={(v) => [String(v ?? 0), tL("countLabel")]} contentStyle={{ borderRadius: 0, borderColor: "#cbd5e1", fontSize: 12 }} />
              <Bar dataKey="value" radius={[0, 0, 0, 0]} maxBarSize={48}>
                {data.map((entry, idx) => (
                  <Cell key={entry.name} fill={ACTIVITY_COLORS[idx % ACTIVITY_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
