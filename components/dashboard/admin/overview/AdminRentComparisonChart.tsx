"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ADMIN_RENT_COMPARISON_SERIES,
  sliceRentComparisonByRange,
  type AdminOverviewDateRange,
} from "@/data/admin-overview-fixtures";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";

interface Props {
  dateRange: AdminOverviewDateRange;
}

interface RentPoint {
  month: string;
  expected: number;
  collected: number;
  expectedRwf: number;
  collectedRwf: number;
}

export function AdminRentComparisonChart({ dateRange }: Props) {
  const t = useTranslations("admin.overview.rentChart");
  const locale = useLocale() as AppLocale;

  const { chartData, rate } = useMemo(() => {
    const sliced = sliceRentComparisonByRange(ADMIN_RENT_COMPARISON_SERIES, dateRange);
    const totalExpected = sliced.reduce((sum, p) => sum + p.expectedRwf, 0);
    const totalCollected = sliced.reduce((sum, p) => sum + p.collectedRwf, 0);
    const pct = totalExpected > 0 ? Math.round((totalCollected / totalExpected) * 100) : 0;
    return {
      chartData: sliced.map<RentPoint>((p) => ({
        month: p.month,
        expected: Math.round((p.expectedRwf / 1_000_000) * 10) / 10,
        collected: Math.round((p.collectedRwf / 1_000_000) * 10) / 10,
        expectedRwf: p.expectedRwf,
        collectedRwf: p.collectedRwf,
      })),
      rate: pct,
    };
  }, [dateRange]);

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-6 py-5">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("title")}</h3>
          <p className="mt-1.5 text-sm leading-relaxed tracking-wide text-body">{t("subtitle")}</p>
        </div>
        <span className="border border-brand-blue/30 bg-brand-tint px-3 py-1 text-xs font-semibold tracking-wide tabular-nums text-brand-blue">
          {t("collectionRate", { rate })}
        </span>
      </div>

      <div className="px-4 pb-5 pt-6">
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 16, left: -4, bottom: 4 }}>
              <CartesianGrid vertical={false} stroke="#e7e9ee" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12.5, fill: "#5b6472" }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12.5, fill: "#5b6472" }} tickFormatter={(v) => `${v}M`} />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0]?.payload as RentPoint | undefined;
                  if (!row) return null;
                  const gap = Math.max(0, row.expectedRwf - row.collectedRwf);
                  return (
                    <div className="border border-line bg-white p-3 text-xs shadow-sm">
                      <p className="mb-1.5 font-semibold text-ink">{label}</p>
                      <p className="flex items-center justify-between gap-4 tabular-nums text-body">
                        <span>{t("expected")}:</span>
                        <span className="font-semibold text-ink">{formatRwfLocalized(row.expectedRwf, locale)}</span>
                      </p>
                      <p className="mt-1 flex items-center justify-between gap-4 tabular-nums text-body">
                        <span>{t("collected")}:</span>
                        <span className="font-semibold text-brand-blue">{formatRwfLocalized(row.collectedRwf, locale)}</span>
                      </p>
                      <p className="mt-1.5 flex items-center justify-between gap-4 border-t border-line pt-1.5 tabular-nums text-amber-700">
                        <span>{t("difference")}:</span>
                        <span className="font-semibold">{formatRwfLocalized(gap, locale)}</span>
                      </p>
                    </div>
                  );
                }}
              />
              <Legend wrapperStyle={{ fontSize: 12.5 }} />
              <Line type="monotone" dataKey="expected" name={t("expected")} stroke="#64748b" strokeWidth={2} strokeDasharray="5 4" dot={{ r: 3, fill: "#64748b" }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="collected" name={t("collected")} stroke="#1d4ed8" strokeWidth={2.5} dot={{ r: 3.5, fill: "#1d4ed8" }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
