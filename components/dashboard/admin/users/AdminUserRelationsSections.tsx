import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import type { ApiAdminUserFullProfileDto } from "@/lib/api/admin-user-profile.api";
import { getAdminStatusTone } from "@/utils/admin-status-tone";

export function AdminUserRelationsSections({ profile }: { profile: ApiAdminUserFullProfileDto }) {
  const t = useTranslations("admin.userProfile");
  const locale = useLocale() as AppLocale;

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("propertiesTitle", { count: profile.properties.length })}</h3></div>
        <div className="divide-y divide-line">
          {profile.properties.length === 0 ? <p className="p-4 text-xs text-body">{t("emptyProperties")}</p> : profile.properties.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 px-5 py-3 text-xs">
              <div><Link href={`/admin/properties/${encodeURIComponent(p.id)}`} className="font-semibold text-brand-blue hover:underline">{p.title}</Link><p className="text-body">{p.propety_number} · {p.district}</p></div>
              <StatusBadge label={p.moderationStatus} tone={getAdminStatusTone(p.moderationStatus === "ACTIVE" ? "Active" : "Pending")} />
            </div>
          ))}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("leasesTitle", { count: profile.leases.length })}</h3></div>
        <div className="divide-y divide-line">
          {profile.leases.length === 0 ? <p className="p-4 text-xs text-body">{t("emptyLeases")}</p> : profile.leases.map((l) => (
            <div key={l.id} className="flex items-center justify-between gap-3 px-5 py-3 text-xs">
              <div><Link href={`/admin/leases/${encodeURIComponent(l.id)}`} className="font-semibold text-brand-blue hover:underline">{l.property.title}</Link><p className="text-body">{l.renter.name} · {formatRwfLocalized(l.monthlyRent, locale)}</p></div>
              <StatusBadge label={l.status} tone={getAdminStatusTone(l.status)} />
            </div>
          ))}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("paymentsTitle", { count: profile.payments.length })}</h3></div>
        <div className="divide-y divide-line">
          {profile.payments.length === 0 ? <p className="p-4 text-xs text-body">{t("emptyPayments")}</p> : profile.payments.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 px-5 py-3 text-xs">
              <div><Link href={`/admin/payments/${encodeURIComponent(p.id)}`} className="font-semibold text-brand-blue hover:underline">{p.transactionId ?? p.id.slice(0, 10)}</Link><p className="tabular-nums text-body">{formatRwfLocalized(p.amount, locale)}</p></div>
              <StatusBadge label={p.status} tone={getAdminStatusTone(p.status)} />
            </div>
          ))}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("moderationReportsTitle", { count: profile.moderationReports.length })}</h3></div>
        <div className="divide-y divide-line">
          {profile.moderationReports.length === 0 ? <p className="p-4 text-xs text-body">{t("emptyModerationReports")}</p> : profile.moderationReports.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-xs">
              <div><Link href={`/admin/moderation/${encodeURIComponent(r.id)}`} className="font-semibold text-brand-blue hover:underline">{r.property.title}</Link><p className="text-body">{r.category} · {new Date(r.createdAt).toLocaleDateString()}</p></div>
              <StatusBadge label={r.status} tone={getAdminStatusTone(r.status)} />
            </div>
          ))}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("debtReportsTitle", { count: profile.debtReports.length })}</h3></div>
        <div className="divide-y divide-line">
          {profile.debtReports.length === 0 ? <p className="p-4 text-xs text-body">{t("emptyDebtReports")}</p> : profile.debtReports.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-3 px-5 py-2.5 text-xs">
              <div><Link href={`/admin/renter-history/${encodeURIComponent(d.id)}`} className="font-semibold text-brand-blue hover:underline">{d.id.slice(0, 10)}</Link><p className="tabular-nums text-body">{formatRwfLocalized(d.claimedAmount, locale)} · {new Date(d.createdAt).toLocaleDateString()}</p></div>
              <StatusBadge label={d.status} tone={getAdminStatusTone(d.status)} />
            </div>
          ))}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("auditEventsTitle", { count: profile.auditLogs.length })}</h3></div>
        <div className="divide-y divide-line">
          {profile.auditLogs.length === 0 ? <p className="p-4 text-xs text-body">{t("emptyActivity")}</p> : profile.auditLogs.slice(0, 8).map((log) => (
            <div key={log.id} className="px-5 py-2.5 text-xs"><p className="font-semibold text-ink">{log.action}</p><p className="text-body">{log.adminName ?? "System"} · {new Date(log.createdAt).toLocaleString()}</p></div>
          ))}
        </div>
      </section>
    </div>
  );
}
