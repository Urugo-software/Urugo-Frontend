"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useAdminWorkspace } from "@/store/admin-workspace.store";

type GeoLevel = "province" | "district" | "sector";

const SLICE_COLORS = ["#1d4ed8", "#3b82f6", "#64748b", "#94a3b8", "#cbd5e1", "#0e1116"];

export function AdminGeographyPanel() {
  const t = useTranslations("admin.charts");
  const properties = useAdminWorkspace((s) => s.properties);
  const [level, setLevel] = useState<GeoLevel>("district");

  const labels: Record<GeoLevel, string> = {
    province: t("province"),
    district: t("district"),
    sector: t("sector"),
  };

  const rows = useMemo(() => {
    const counts = new Map<string, number>();
    for (const property of properties) {
      const area = property[level] || "Unknown";
      counts.set(area, (counts.get(area) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([area, count]) => ({ area, count }))
      .sort((a, b) => b.count - a.count || a.area.localeCompare(b.area));
  }, [level, properties]);

  return (
    <section className="flex h-full flex-col border border-line bg-white shadow-2xs">
      <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-5">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("geographyTitle")}</h3>
          <p className="mt-1.5 text-sm leading-relaxed tracking-wide text-body">{t("geographySubtitle")}</p>
        </div>
        <select
          value={level}
          onChange={(event) => setLevel(event.target.value as GeoLevel)}
          aria-label={t("geographyGroupingAria")}
          className="h-9 rounded-none border border-line bg-white px-2.5 text-xs font-semibold tracking-wide text-ink"
        >
          {(Object.entries(labels) as Array<[GeoLevel, string]>).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="h-[180px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={rows} dataKey="count" nameKey="area" innerRadius={48} outerRadius={78} paddingAngle={2} stroke="none">
                {rows.map((entry, idx) => (
                  <Cell key={entry.area} fill={SLICE_COLORS[idx % SLICE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name) => [t("propertiesCount", { count: Number(value ?? 0) }), String(name)]}
                contentStyle={{ borderColor: "#e7e9ee", borderRadius: 0, fontSize: 13 }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="divide-y divide-line">
          {rows.map((item, idx) => (
            <div key={item.area} className="flex items-center justify-between gap-3 py-2 text-sm tracking-wide">
              <span className="flex min-w-0 items-center gap-2">
                <span aria-hidden="true" className="size-2.5 shrink-0" style={{ backgroundColor: SLICE_COLORS[idx % SLICE_COLORS.length] }} />
                <span className="truncate font-medium text-ink">{item.area}</span>
              </span>
              <span className="shrink-0 font-semibold tabular-nums text-body">{t("propertiesCount", { count: item.count })}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
