"use client";

import { useLocale, useTranslations } from "next-intl";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { ApiMonthlyRentPointDto } from "@/lib/api/admin-platform.api";

function formatMonthLabel(year: number, month: number, locale: string) {
  return new Intl.DateTimeFormat(locale === "rw" ? "rw-RW" : "en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

function formatAxisRwf(value: number) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
}

export function AdminLiveRentComparisonChart({ points }: { points: ApiMonthlyRentPointDto[] }) {
  const t = useTranslations("admin.overview.rentChart");
  const locale = useLocale() as AppLocale;
  const chartData = points.map((p) => ({
    ...p,
    label: formatMonthLabel(p.billingYear, p.billingMonth, locale),
  }));
  const totalExpected = points.reduce((sum, p) => sum + p.expectedRwf, 0);
  const totalCollected = points.reduce((sum, p) => sum + p.collectedRwf, 0);
  const rate = totalExpected > 0 ? Math.round((totalCollected / totalExpected) * 100) : 0;

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-6 py-4">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("title")}</h3>
          <p className="mt-1 text-xs leading-relaxed text-body">{t("subtitle")}</p>
        </div>
        <span className="border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold tabular-nums text-emerald-800">
          {t("collectionRate", { rate })}
        </span>
      </div>
      <div className="px-4 pb-5 pt-5">
        {totalExpected === 0 && totalCollected === 0 ? (
          <div className="grid h-[260px] place-items-center text-sm text-body">{t("difference")}: {formatRwfLocalized(0, locale)}</div>
        ) : (
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: 12, bottom: 20 }}>
                <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} label={{ value: t("axisMonth"), position: "insideBottom", offset: -12, style: { fontSize: 11, fill: "#64748b" } }} />
                <YAxis tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} width={68} tickFormatter={formatAxisRwf} label={{ value: "RWF", angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "#64748b" } }} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    const row = payload[0]?.payload as ApiMonthlyRentPointDto | undefined;
                    if (!row) return null;
                    const gap = Math.max(0, row.expectedRwf - row.collectedRwf);
                    return (
                      <div className="border border-line bg-white p-3 text-xs shadow-sm">
                        <p className="mb-1.5 font-semibold text-ink">{label}</p>
                        <p className="flex justify-between gap-4 tabular-nums text-body"><span>{t("expected")}:</span><span className="font-semibold text-slate-700">{formatRwfLocalized(row.expectedRwf, locale)}</span></p>
                        <p className="mt-1 flex justify-between gap-4 tabular-nums text-body"><span>{t("collected")}:</span><span className="font-semibold text-emerald-700">{formatRwfLocalized(row.collectedRwf, locale)}</span></p>
                        <p className="mt-1.5 flex justify-between gap-4 border-t border-line pt-1.5 tabular-nums text-amber-700"><span>{t("difference")}:</span><span className="font-semibold">{formatRwfLocalized(gap, locale)}</span></p>
                      </div>
                    );
                  }}
                />
                <Legend verticalAlign="top" wrapperStyle={{ fontSize: 12, paddingBottom: 8 }} />
                <Line type="monotone" dataKey="expectedRwf" name={t("expected")} stroke="#64748b" strokeWidth={2} strokeDasharray="5 4" dot={{ r: 3, fill: "#64748b" }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="collectedRwf" name={t("collected")} stroke="#059669" strokeWidth={2.5} dot={{ r: 3.5, fill: "#059669" }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
