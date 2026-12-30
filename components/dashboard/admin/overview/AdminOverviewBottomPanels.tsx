import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { ApiAdminOverviewDto } from "@/lib/api/admin-platform.api";

export function AdminOverviewBottomPanels({ overview }: { overview: ApiAdminOverviewDto }) {
  const tL = useTranslations("admin.live");
  const locale = useLocale() as AppLocale;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <section className="border border-line bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tL("paymentsByStatus")}</h3>
          <Link href="/admin/analytics" className="text-xs font-semibold text-brand-blue hover:underline">{tL("viewAll")}</Link>
        </div>
        <div className="divide-y divide-line">
          {overview.paymentSummary.length === 0 ? (
            <p className="p-5 text-sm text-body">{tL("noPayments")}</p>
          ) : (
            overview.paymentSummary.map((row) => (
              <div key={row.status} className="flex items-center justify-between px-5 py-3 text-sm">
                <span className="font-semibold text-ink">{row.status} ({row.count})</span>
                <span className="tabular-nums text-body">{formatRwfLocalized(row.amountTotal, locale)}</span>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tL("recentAuditActivity")}</h3>
          <Link href="/admin/audit-logs" className="text-xs font-semibold text-brand-blue hover:underline">{tL("viewAll")}</Link>
        </div>
        <div className="divide-y divide-line">
          {overview.recentAuditLogs.length === 0 ? (
            <p className="p-5 text-sm text-body">{tL("noAuditEntries")}</p>
          ) : (
            overview.recentAuditLogs.map((log) => (
              <div key={log.id} className="px-5 py-3 text-xs">
                <p className="font-semibold text-ink">{log.action}</p>
                <p className="text-body">{log.adminName ?? "System"} · {log.targetType} · {new Date(log.createdAt).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
