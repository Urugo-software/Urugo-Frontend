import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { getAdminStatusTone } from "@/utils/admin-status-tone";

export function AdminPropertyRelationsCards({ property: p }: { property: Record<string, unknown> }) {
  const t = useTranslations("admin.propertyProfile");
  const locale = useLocale() as AppLocale;
  const units = (p.units as Array<{ id: string; displayName: string | null; unitType: string | null; bedrooms: number | null; bathrooms: number | null; monthlyRent: number | null; isActive: boolean }>) ?? [];
  const reports = (p.moderationReports as Array<{ id: string; category: string; status: string; createdAt: string }>) ?? [];
  const auditLogs = (p.auditLogs as Array<{ id: string; adminName: string | null; action: string; details: string | null; createdAt: string }>) ?? [];

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("unitsTitle", { count: units.length })}</h3></div>
        <div className="divide-y divide-line">
          {units.length === 0 ? <p className="p-4 text-xs text-body">{t("noUnits")}</p> : units.map((u) => (
            <div key={u.id} className="flex items-center justify-between gap-3 px-5 py-3 text-xs">
              <div><p className="font-semibold text-ink">{u.displayName ?? u.id.slice(0, 8)}</p><p className="text-body">{u.unitType ?? "—"} · {u.monthlyRent ? formatRwfLocalized(u.monthlyRent, locale) : "—"}</p></div>
              <StatusBadge label={u.isActive ? "Active" : "Disabled"} tone={getAdminStatusTone(u.isActive ? "Active" : "Disabled")} />
            </div>
          ))}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("moderationTitle", { count: reports.length })}</h3></div>
        <div className="divide-y divide-line">
          {reports.length === 0 ? <p className="p-4 text-xs text-body">{t("noReports")}</p> : reports.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 px-5 py-3 text-xs">
              <div><Link href={`/admin/moderation/${encodeURIComponent(r.id)}`} className="font-semibold text-brand-blue hover:underline">{r.category}</Link><p className="text-body">{new Date(r.createdAt).toLocaleDateString()}</p></div>
              <StatusBadge label={r.status} tone={getAdminStatusTone(r.status)} />
            </div>
          ))}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("auditTitle", { count: auditLogs.length })}</h3></div>
        <div className="divide-y divide-line">
          {auditLogs.length === 0 ? <p className="p-4 text-xs text-body">{t("noAudit")}</p> : auditLogs.map((log) => (
            <div key={log.id} className="px-5 py-2.5 text-xs"><p className="font-semibold text-ink">{log.action}</p><p className="text-body">{log.adminName ?? "System"} · {new Date(log.createdAt).toLocaleString()}</p></div>
          ))}
        </div>
      </section>
    </div>
  );
}
