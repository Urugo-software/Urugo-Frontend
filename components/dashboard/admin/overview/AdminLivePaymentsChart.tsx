"use client";

import { useLocale, useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { ApiAdminAnalyticsDto } from "@/lib/api/admin-platform.api";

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

export function AdminLivePaymentsChart({ analytics }: { analytics: ApiAdminAnalyticsDto }) {
  const tL = useTranslations("admin.live");
  const locale = useLocale() as AppLocale;
  const data = analytics.paymentsByStatus.map((row) => ({
    status: row.status,
    amountTotal: row.amountTotal,
    count: row.count,
  }));

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tL("paymentsByStatusPeriod")}</h3>
        <span className="text-[11px] tabular-nums text-body">{analytics.range.toUpperCase()}</span>
      </div>
      <div className="p-5">
        {data.length === 0 ? (
          <div className="grid h-[250px] place-items-center text-sm text-body">{tL("noPaymentsWindow")}</div>
        ) : (
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 12, left: 10, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="status" tick={{ fontSize: 11, fill: "#475569" }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} label={{ value: tL("status"), position: "insideBottom", offset: -12, style: { fontSize: 11, fill: "#64748b" } }} />
                <YAxis tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} width={72} tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} label={{ value: "RWF", angle: -90, position: "insideLeft", style: { fontSize: 11, fill: "#64748b" } }} />
                <Tooltip
                  formatter={(value, _name, item) => {
                    const cnt = (item?.payload as { count?: number } | undefined)?.count ?? 0;
                    return [`${formatRwfLocalized(Number(value ?? 0), locale)} (${cnt})`, tL("amount")];
                  }}
                  contentStyle={{ borderRadius: 0, borderColor: "#cbd5e1", fontSize: 12 }}
                />
                <Bar dataKey="amountTotal" radius={[0, 0, 0, 0]} maxBarSize={52}>
                  {data.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? "#0d9488"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
