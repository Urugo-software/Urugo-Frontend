"use client";

import { useLocale, useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { useLiveAdminPaymentDetailQuery } from "@/hooks/query/admin-platform.hooks";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminDetailGrid } from "./shared/AdminDetailGrid";
import { AdminQueryState } from "./shared/AdminQueryState";
import { AdminShellSection } from "./shared/AdminShellSection";

export function AdminTransactionDetail({ transactionId }: { transactionId: string }) {
  const t = useTranslations("admin.payments");
  const tL = useTranslations("admin.live");
  const locale = useLocale() as AppLocale;
  const query = useLiveAdminPaymentDetailQuery(transactionId);

  if (query.isLoading || query.isError || !query.data) {
    return (
      <AdminShellSection title={t("title")} description={tL("paymentReadOnlyDetail")}>
        <AdminQueryState isLoading={query.isLoading} isError={query.isError || !query.data} onRetry={() => void query.refetch()} errorTitle={tL("paymentNotFound")} />
      </AdminShellSection>
    );
  }

  const p = query.data;
  const renter = p.renter as { name?: string } | undefined;
  const lease = p.lease as { property?: { title?: string; landlord?: { name?: string } } } | undefined;
  const allocations = (p.allocations as Array<{ id: string; amount: number; allocationType: string; rentObligationId: string }>) ?? [];
  const audits = (p.audits as Array<{ id: string; action: string; reason: string | null; createdAt: string }>) ?? [];

  return (
    <AdminShellSection
      title={`Payment ${String(p.transactionId ?? p.id).slice(0, 14)}`}
      description={tL("paymentReadOnlyDetail")}
      action={<StatusBadge label={String(p.status)} tone={getAdminStatusTone(String(p.status))} />}
    >
      <Breadcrumbs items={[{ label: t("title"), href: "/admin/payments" }, { label: String(p.id).slice(0, 10) }]} />
      <AdminDetailGrid
        title={tL("paymentSummary")}
        rows={[
          { label: tL("amount"), value: formatRwfLocalized(Number(p.amount ?? 0), locale) },
          { label: tL("method"), value: String(p.paymentMethod ?? "—") },
          { label: tL("type"), value: String(p.paymentType ?? "—") },
          { label: tL("renter"), value: renter?.name ?? "—" },
          { label: tL("landlord"), value: lease?.property?.landlord?.name ?? "—" },
          { label: tL("property"), value: lease?.property?.title ?? "—" },
        ]}
      />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="border border-line bg-white shadow-2xs">
          <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tL("allocations", { count: allocations.length })}</h3></div>
          <div className="divide-y divide-line">
            {allocations.length === 0 ? <p className="p-5 text-sm text-body">{tL("noAllocations")}</p> : allocations.map((a) => (
              <div key={a.id} className="flex justify-between px-5 py-3 text-xs"><span className="font-semibold text-ink">{a.allocationType}</span><span className="tabular-nums text-body">{formatRwfLocalized(a.amount, locale)}</span></div>
            ))}
          </div>
        </section>
        <section className="border border-line bg-white shadow-2xs">
          <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tL("ledgerAudit", { count: audits.length })}</h3></div>
          <div className="divide-y divide-line">
            {audits.length === 0 ? <p className="p-5 text-sm text-body">{tL("noLedgerAudit")}</p> : audits.map((a) => (
              <div key={a.id} className="px-5 py-3 text-xs"><p className="font-semibold text-ink">{a.action}</p><p className="text-body">{a.reason ?? "—"} · {new Date(a.createdAt).toLocaleString()}</p></div>
            ))}
          </div>
        </section>
      </div>
    </AdminShellSection>
  );
}
