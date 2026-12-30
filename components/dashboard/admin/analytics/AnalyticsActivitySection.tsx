"use client";

import { useLocale, useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ApiAdminAnalyticsReportDto } from "@/lib/api/admin-platform.api";

export function AnalyticsActivitySection({ report }: { report: ApiAdminAnalyticsReportDto }) {
  const t = useTranslations("admin.analyticsReport");
  const locale = useLocale();
  const data = report.activityByMonth.map((m) => ({
    label: new Intl.DateTimeFormat(locale === "rw" ? "rw-RW" : "en-US", { month: "short", year: "2-digit", timeZone: "UTC" }).format(new Date(Date.UTC(m.billingYear, m.billingMonth - 1, 1))) + (m.isMonthToDate ? "*" : ""),
    moderationReports: m.moderationReports,
    debtReports: m.debtReports,
  }));

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="border-b border-line px-5 py-3.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("activityTitle")}</h3>
        <p className="mt-1 text-xs text-body">{t("activityDesc")}</p>
      </div>
      <div className="p-5">
        <div className="h-[240px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, left: 6, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} label={{ value: t("axisMonth"), position: "insideBottom", offset: -12, style: { fontSize: 11, fill: "#64748b" } }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} width={44} label={{ value: t("axisCount"), angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "#64748b" } }} />
              <Tooltip contentStyle={{ borderRadius: 0, borderColor: "#cbd5e1", fontSize: 12 }} />
              <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11.5, paddingBottom: 8 }} />
              <Bar dataKey="moderationReports" name={t("moderationSeries")} fill="#d97706" maxBarSize={32} />
              <Bar dataKey="debtReports" name={t("debtSeries")} fill="#e11d48" maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
