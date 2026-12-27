"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ADMIN_BUSINESS_PERFORMANCE_SERIES,
  sliceBusinessPerformanceByRange,
  type AdminBusinessPerformancePoint,
  type AdminOverviewDateRange,
} from "@/data/admin-overview-fixtures";
import type { AppLocale } from "@/i18n/config";
import { formatNumberLocalized, formatRwfLocalized } from "@/i18n/formatting";

interface Props {
  dateRange: AdminOverviewDateRange;
}

type Mode = "volume" | "counts";

export function AdminBusinessPerformanceChart({ dateRange }: Props) {
  const t = useTranslations("admin.overview.businessPerformance");
  const locale = useLocale() as AppLocale;
  const [mode, setMode] = useState<Mode>("volume");

  const data = useMemo(
    () =>
      sliceBusinessPerformanceByRange(ADMIN_BUSINESS_PERFORMANCE_SERIES, dateRange).map((p) => ({
        ...p,
        rentedM: Math.round((p.rentedVolumeRwf / 1_000_000) * 10) / 10,
        earnedM: Math.round((p.earnedRwf / 1_000_000) * 100) / 100,
      })),
    [dateRange],
  );

  return (
    <section className="flex h-full flex-col border border-line bg-white shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-6 py-5">
        <div className="min-w-0">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("title")}</h3>
          <p className="mt-1.5 text-sm leading-relaxed tracking-wide text-body">{t("subtitle")}</p>
        </div>
        <div className="inline-flex shrink-0 border border-line bg-surface p-0.5">
          {(["volume", "counts"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              className={`cursor-pointer px-3 py-1 text-xs font-semibold transition-colors ${
                mode === key ? "bg-brand text-white" : "text-body hover:text-ink"
              }`}
            >
              {key === "volume" ? t("viewVolume") : t("viewCounts")}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 px-4 pb-5 pt-6">
        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 12, left: -8, bottom: 0 }} barGap={6}>
              <CartesianGrid vertical={false} stroke="#e7e9ee" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12.5, fill: "#5b6472" }} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12.5, fill: "#5b6472" }}
                tickFormatter={(v) => (mode === "volume" ? `${v}M` : String(v))}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0]?.payload as AdminBusinessPerformancePoint | undefined;
                  if (!row) return null;
                  return (
                    <div className="space-y-1 border border-line bg-white p-3 text-xs shadow-sm tabular-nums">
                      <p className="mb-1.5 font-semibold text-ink">{label}</p>
                      <p className="flex justify-between gap-4 text-body"><span>{t("totalRenters")}:</span><strong className="text-ink">{formatNumberLocalized(row.totalRenters, locale)}</strong></p>
                      <p className="flex justify-between gap-4 text-body"><span>{t("listedProperties")}:</span><strong className="text-ink">{formatNumberLocalized(row.listedProperties, locale)}</strong></p>
                      <p className="flex justify-between gap-4 border-t border-line pt-1 text-body"><span>{t("rentedVolume")}:</span><strong className="text-ink">{formatRwfLocalized(row.rentedVolumeRwf, locale)}</strong></p>
                      <p className="flex justify-between gap-4 text-brand-blue"><span>{t("earned")}:</span><strong>{formatRwfLocalized(row.earnedRwf, locale)}</strong></p>
                    </div>
                  );
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12.5 }} />
              {mode === "volume" ? (
                <>
                  <Bar dataKey="rentedM" name={t("rentedVolume")} fill="#cbd5e1" radius={0} />
                  <Bar dataKey="earnedM" name={t("earned")} fill="#1d4ed8" radius={0} />
                </>
              ) : (
                <>
                  <Bar dataKey="totalRenters" name={t("totalRenters")} fill="#1d4ed8" radius={0} />
                  <Bar dataKey="listedProperties" name={t("listedProperties")} fill="#64748b" radius={0} />
                </>
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
