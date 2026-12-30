"use client";

import { useLocale, useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { useLiveAdminRenterHistoryDetailQuery } from "@/hooks/query/admin-platform.hooks";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminDetailGrid } from "../shared/AdminDetailGrid";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminShellSection } from "../shared/AdminShellSection";

export function AdminRenterHistoryDetailView({ recordId }: { recordId: string }) {
  const t = useTranslations("admin.renterHistory");
  const tL = useTranslations("admin.live");
  const locale = useLocale() as AppLocale;
  const query = useLiveAdminRenterHistoryDetailQuery(recordId);

  if (query.isLoading || query.isError || !query.data) {
    return (
      <AdminShellSection title={t("title")} description="Read-only oversight">
        <AdminQueryState isLoading={query.isLoading} isError={query.isError || !query.data} onRetry={() => void query.refetch()} errorTitle={tL("recordNotFound")} />
      </AdminShellSection>
    );
  }

  const r = query.data;
  const renter = r.renter as { name?: string } | undefined;
  const landlord = r.landlord as { name?: string } | undefined;
  const lease = r.lease as { property?: { title?: string } } | undefined;

  return (
    <AdminShellSection
      title={`Record ${String(r.id).slice(0, 10)}`}
      description={tL("renterHistoryDetailDesc")}
      action={<StatusBadge label={String(r.status)} tone={getAdminStatusTone(String(r.status))} />}
    >
      <Breadcrumbs items={[{ label: t("title"), href: "/admin/renter-history" }, { label: String(r.id).slice(0, 10) }]} />
      <AdminDetailGrid
        title={tL("reportSummary")}
        rows={[
          { label: "Renter", value: renter?.name ?? "—" },
          { label: "Landlord", value: landlord?.name ?? "—" },
          { label: "Property", value: lease?.property?.title ?? "—" },
          { label: "Claimed Amount", value: formatRwfLocalized(Number(r.claimedAmount ?? 0), locale) },
          { label: "Explanation", value: String(r.explanation ?? "—") },
          { label: "Dispute Reason", value: String(r.disputeReason ?? "—") },
        ]}
      />
    </AdminShellSection>
  );
}
