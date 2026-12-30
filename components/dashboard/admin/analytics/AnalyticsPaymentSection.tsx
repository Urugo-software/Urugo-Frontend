"use client";

import { useLocale, useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { ApiAdminAnalyticsReportDto } from "@/lib/api/admin-platform.api";

const STATUS_COLORS: Record<string, string> = {
  PAID: "#059669",
  CONFIRMED: "#059669",
  PENDING: "#d97706",
  PARTIAL: "#7c3aed",
  FAILED: "#e11d48",
  REVERSED: "#e11d48",
  CANCELLED: "#64748b",
  EXPIRED: "#64748b",
};

export function AnalyticsPaymentSection({ report }: { report: ApiAdminAnalyticsReportDto }) {
  const t = useTranslations("admin.analyticsReport");
  const locale = useLocale() as AppLocale;
  const { paymentPerformance: pay } = report;
  const monthlyData = pay.byMonth.map((m) => ({
    label: new Intl.DateTimeFormat(locale === "rw" ? "rw-RW" : "en-US", { month: "short", year: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(m.billingYear, m.billingMonth - 1, 1))) + (m.isMonthToDate ? "*" : ""),
    confirmed: m.confirmedCount,
    pending: m.pendingCount,
    failed: m.failedCount,
  }));

  return (
    <div className="space-y-4">
      <p className="border border-line bg-surface/50 px-4 py-2 text-xs text-body">{t("paymentVolumeDisclaimer")}</p>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="border border-line bg-white shadow-2xs">
          <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("paymentStatusAmountTitle")}</h3></div>
          <div className="p-5">
            {pay.byStatus.length === 0 ? (
              <div className="grid h-[240px] place-items-center text-sm text-body">{t("noDataWindow")}</div>
            ) : (
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pay.byStatus} margin={{ top: 8, right: 12, left: 10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="status" tick={{ fontSize: 10.5, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} label={{ value: t("axisStatus"), position: "insideBottom", offset: -12, style: { fontSize: 11, fill: "#64748b" } }} />
                    <YAxis tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} width={68} tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} label={{ value: "RWF", angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "#64748b" } }} />
                    <Tooltip formatter={(value, _name, item) => [`${formatRwfLocalized(Number(value ?? 0), locale)} (${(item?.payload as { count?: number })?.count ?? 0})`, t("axisAmount")]} contentStyle={{ borderRadius: 0, borderColor: "#cbd5e1", fontSize: 12 }} />
                    <Bar dataKey="amountTotal" maxBarSize={48}>
                      {pay.byStatus.map((entry) => <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? "#0d9488"} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </section>

        <section className="border border-line bg-white shadow-2xs">
          <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("paymentAttemptsTitle")}</h3></div>
          <div className="p-5">
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 8, right: 12, left: 6, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} label={{ value: t("axisMonth"), position: "insideBottom", offset: -12, style: { fontSize: 11, fill: "#64748b" } }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} width={44} label={{ value: t("axisCount"), angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "#64748b" } }} />
                  <Tooltip contentStyle={{ borderRadius: 0, borderColor: "#cbd5e1", fontSize: 12 }} />
                  <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11.5, paddingBottom: 8 }} />
                  <Bar dataKey="confirmed" name={t("confirmedSeries")} fill="#059669" maxBarSize={24} />
                  <Bar dataKey="pending" name={t("pendingSeries")} fill="#d97706" maxBarSize={24} />
                  <Bar dataKey="failed" name={t("failedSeries")} fill="#e11d48" maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
