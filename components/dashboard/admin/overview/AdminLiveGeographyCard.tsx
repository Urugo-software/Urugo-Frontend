"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type { ApiAdminAnalyticsDto } from "@/lib/api/admin-platform.api";

const LOCATION_COLORS = [
  "#0d9488",
  "#d97706",
  "#7c3aed",
  "#e11d48",
  "#059669",
  "#0284c7",
  "#c026d3",
  "#ea580c",
  "#4f46e5",
  "#475569",
];

export function AdminLiveGeographyCard({ analytics }: { analytics: ApiAdminAnalyticsDto }) {
  const tL = useTranslations("admin.live");
  const tC = useTranslations("admin.charts");
  const [level, setLevel] = useState<"district" | "city">("district");

  const rawRows =
    level === "city" && analytics.propertiesByCity?.length
      ? analytics.propertiesByCity.map((c) => ({ area: c.city || "Unknown", count: c.count }))
      : analytics.propertiesByDistrict.map((d) => ({ area: d.district || "Unknown", count: d.count }));
  const total = rawRows.reduce((sum, r) => sum + r.count, 0);
  const max = Math.max(1, ...rawRows.map((r) => r.count));

  return (
    <section className="flex h-full flex-col border border-line bg-white shadow-2xs">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tL("propertiesByDistrict")}</h3>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value as "district" | "city")}
          aria-label={tC("geographyGroupingAria")}
          className="h-8 rounded-none border border-line bg-white px-2 text-xs font-semibold text-ink"
        >
          <option value="district">{tC("district")}</option>
          <option value="city">{tL("cityLabel")}</option>
        </select>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        {rawRows.length === 0 ? (
          <p className="text-sm text-body">{tL("none")}</p>
        ) : (
          <>
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={rawRows} dataKey="count" nameKey="area" innerRadius={46} outerRadius={78} paddingAngle={2} stroke="#ffffff" strokeWidth={1}>
                    {rawRows.map((entry, idx) => (
                      <Cell key={entry.area} fill={LOCATION_COLORS[idx % LOCATION_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name) => {
                      const n = Number(value ?? 0);
                      const pct = total > 0 ? Math.round((n / total) * 100) : 0;
                      return [`${n} (${pct}%)`, String(name)];
                    }}
                    contentStyle={{ borderColor: "#cbd5e1", borderRadius: 0, fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5">
              {rawRows.map((row, idx) => {
                const color = LOCATION_COLORS[idx % LOCATION_COLORS.length];
                const pct = total > 0 ? Math.round((row.count / total) * 100) : 0;
                return (
                  <div key={row.area} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-semibold text-ink">
                        <span aria-hidden="true" className="size-2.5 shrink-0" style={{ backgroundColor: color }} />
                        {row.area}
                      </span>
                      <span className="tabular-nums text-body">{row.count} ({pct}%)</span>
                    </div>
                    <div className="h-2 w-full bg-surface">
                      <div className="h-full" style={{ width: `${Math.max(4, Math.round((row.count / max) * 100))}%`, backgroundColor: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
