"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { useLiveAdminLeaseDetailQuery } from "@/hooks/query/admin-platform.hooks";
import { computeBillingPeriodAmount, type LeaseVariableContext } from "@/utils/admin-lease-agreement";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminDetailGrid } from "../shared/AdminDetailGrid";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminShellSection } from "../shared/AdminShellSection";
import { AdminLeaseAgreementSection, type LeaseAgreementViewData } from "./AdminLeaseAgreementSection";

export function AdminLeaseDetailView({ leaseId }: { leaseId: string }) {
  const t = useTranslations("admin.leases");
  const tL = useTranslations("admin.live");
  const tA = useTranslations("admin.leaseAgreement");
  const locale = useLocale() as AppLocale;
  const query = useLiveAdminLeaseDetailQuery(leaseId);

  if (query.isLoading || query.isError || !query.data) {
    return (
      <AdminShellSection title={t("title")} description={t("description")}>
        <AdminQueryState isLoading={query.isLoading} isError={query.isError || !query.data} onRetry={() => void query.refetch()} errorTitle={tL("leaseNotFound")} />
      </AdminShellSection>
    );
  }

  const l = query.data;
  const renter = l.renter as { id?: string; name?: string; email?: string; phoneNumber?: string } | undefined;
  const unit = l.unit as { id?: string; displayName?: string; unitType?: string; floor?: string } | null | undefined;
  const property = l.property as { id?: string; title?: string; propety_number?: string; address?: string; district?: string; city?: string; includesWater?: boolean; includesElectricity?: boolean; landlord?: { id?: string; name?: string; email?: string; phoneNumber?: string } } | undefined;
  const agreement = l.agreement as LeaseAgreementViewData | null | undefined;
  const pauses = (l.billingPauses as Array<{ id: string; reason: string; pausedAt: string; resumedAt: string | null }>) ?? [];

  const monthlyRent = Number(l.monthlyRent ?? 0);
  const frequency = l.paymentFrequency ? String(l.paymentFrequency) : null;
  const billingPeriod = computeBillingPeriodAmount(monthlyRent, frequency);
  const location = [property?.address, property?.district, property?.city].filter(Boolean).join(", ");
  const startDate = l.startDate ? String(l.startDate) : null;
  const endDate = l.endDate ? String(l.endDate) : null;

  const leaseContext: LeaseVariableContext = {
    landlordName: property?.landlord?.name ?? null,
    landlordPhone: property?.landlord?.phoneNumber ?? null,
    landlordEmail: property?.landlord?.email ?? null,
    renterName: renter?.name ?? null,
    renterPhone: renter?.phoneNumber ?? null,
    renterEmail: renter?.email ?? null,
    propertyName: property?.title ?? property?.propety_number ?? null,
    propertyAddress: location || null,
    unitNumber: unit?.displayName ?? null,
    monthlyRent: monthlyRent || null,
    securityDeposit: l.securityDeposit != null ? Number(l.securityDeposit) : null,
    paymentDueDay: l.paymentDueDay != null ? Number(l.paymentDueDay) : null,
    startDate,
    endDate,
    includesWater: property?.includesWater ?? null,
    includesElectricity: property?.includesElectricity ?? null,
    earlyTerminationRentPolicy: l.earlyTerminationRentPolicy ? String(l.earlyTerminationRentPolicy) : null,
  };

  const rows = [
    { label: tA("leaseId"), value: <span className="font-mono text-xs">{String(l.id)}</span> },
    { label: tL("property"), value: property?.id ? <Link href={`/admin/properties/${encodeURIComponent(property.id)}`} className="font-semibold text-brand-blue hover:underline">{property.title ?? property.propety_number}</Link> : "—" },
    { label: tA("unit"), value: unit?.displayName ?? unit?.unitType ?? "—" },
    { label: tL("landlord"), value: property?.landlord?.id ? <Link href={`/admin/users/${encodeURIComponent(property.landlord.id)}`} className="font-semibold text-brand-blue hover:underline">{property.landlord.name}</Link> : "—" },
    { label: tL("renter"), value: renter?.id ? <Link href={`/admin/users/${encodeURIComponent(renter.id)}`} className="font-semibold text-brand-blue hover:underline">{renter.name}</Link> : "—" },
    { label: tL("monthlyRent"), value: formatRwfLocalized(monthlyRent, locale) },
    { label: tL("frequency"), value: frequency ?? "—" },
    ...(billingPeriod && billingPeriod.months > 1 ? [{ label: tA("billingPeriodAmount"), value: `${formatRwfLocalized(billingPeriod.amount, locale)} (${billingPeriod.months} mo)` }] : []),
    { label: tA("commencementDate"), value: startDate ? new Date(startDate).toLocaleDateString() : "—" },
    { label: tA("expiryDate"), value: endDate ? new Date(endDate).toLocaleDateString() : tA("openEnded") },
    { label: tA("paymentDueDay"), value: l.paymentDueDay != null ? String(l.paymentDueDay) : "—" },
    { label: tA("securityDeposit"), value: l.securityDeposit != null ? formatRwfLocalized(Number(l.securityDeposit), locale) : "—" },
    { label: tA("graceDays"), value: l.graceDays != null ? String(l.graceDays) : "—" },
    { label: tL("agreementStatus"), value: agreement?.status ?? tL("none") },
    { label: tA("createdAt"), value: l.createdAt ? new Date(String(l.createdAt)).toLocaleString() : "—" },
    { label: tA("updatedAt"), value: l.updatedAt ? new Date(String(l.updatedAt)).toLocaleString() : "—" },
  ];

  return (
    <AdminShellSection
      title={`Lease ${String(l.id).slice(0, 12)}`}
      description={tL("readOnlyLease")}
      action={<StatusBadge label={String(l.status)} tone={getAdminStatusTone(String(l.status))} />}
    >
      <Breadcrumbs items={[{ label: t("title"), href: "/admin/leases" }, { label: String(l.id).slice(0, 12) }]} />
      <AdminDetailGrid title={tL("leaseSummary")} rows={rows} />
      <AdminLeaseAgreementSection agreement={agreement} leaseContext={leaseContext} />
      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tL("billingPauses", { count: pauses.length })}</h3></div>
        <div className="divide-y divide-line">
          {pauses.length === 0 ? <p className="p-5 text-sm text-body">{tL("noBillingPauses")}</p> : pauses.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs">
              <div>
                <p className="font-semibold text-ink">{p.reason}</p>
                <p className="text-body">{tL("pausedOn", { date: new Date(p.pausedAt).toLocaleDateString() })} · {p.resumedAt ? tL("resumedOn", { date: new Date(p.resumedAt).toLocaleDateString() }) : tL("activePause")}</p>
              </div>
              <StatusBadge label={p.resumedAt ? "Resumed" : "Active"} tone={p.resumedAt ? "neutral" : "warning"} />
            </div>
          ))}
        </div>
      </section>
    </AdminShellSection>
  );
}
