"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { useLiveAdminPropertiesQuery } from "@/hooks/query/admin-platform.hooks";
import type { ApiAdminPropertyRow } from "@/lib/api/admin-platform.api";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminEntityTable, type AdminTableColumn } from "../shared/AdminEntityTable";
import { AdminFilterBar } from "../shared/AdminFilterBar";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminShellSection } from "../shared/AdminShellSection";

const PAGE_SIZE = 15;

export function AdminPropertiesView() {
  const t = useTranslations("admin.properties");
  const tL = useTranslations("admin.live");
  const locale = useLocale() as AppLocale;
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [moderationFilter, setModerationFilter] = useState("");
  const [districtFilter, setDistrictFilter] = useState("");

  const query = useLiveAdminPropertiesQuery({
    page,
    limit: PAGE_SIZE,
    search: searchQuery.trim() || undefined,
    moderationStatus: moderationFilter || undefined,
    district: districtFilter || undefined,
  });

  const resetFilters = () => { setPage(1); setSearchQuery(""); setModerationFilter(""); setDistrictFilter(""); };
  const items = query.data?.properties ?? [];

  const columns: AdminTableColumn<ApiAdminPropertyRow>[] = [
    { key: "id", header: t("colId"), render: (p) => <Link href={`/admin/properties/${encodeURIComponent(p.id)}`} className="font-semibold tabular-nums text-brand-blue hover:underline">{p.propety_number}</Link> },
    { key: "title", header: t("colProperty"), render: (p) => <div><p className="font-semibold text-ink">{p.title}</p><p className="text-xs text-body">{p.district}, {p.city}</p></div> },
    { key: "landlord", header: t("colLandlord"), render: (p) => p.landlord ? <Link href={`/admin/users/${encodeURIComponent(p.landlord.id)}`} className="text-body hover:text-brand-blue hover:underline">{p.landlord.name}</Link> : "—" },
    { key: "rent", header: t("colRent"), render: (p) => <span className="font-semibold tabular-nums text-ink">{p.monthlyRent ? formatRwfLocalized(p.monthlyRent, locale) : "—"}</span> },
    { key: "status", header: tL("status"), render: (p) => <StatusBadge label={p.isActive ? p.status : "INACTIVE"} tone={getAdminStatusTone(p.isActive ? "Active" : "Disabled")} /> },
    { key: "moderation", header: tL("moderation"), render: (p) => <StatusBadge label={p.moderationStatus} tone={getAdminStatusTone(p.moderationStatus === "ACTIVE" ? "Active" : p.moderationStatus === "PAUSED" ? "Pending" : "Suspended")} /> },
  ];

  return (
    <AdminShellSection title={t("title")} description={t("description")}>
      <AdminFilterBar
        searchQuery={searchQuery}
        onSearchChange={(val) => { setSearchQuery(val); setPage(1); }}
        searchPlaceholder={t("searchPlaceholder")}
        searchLabel={t("searchPlaceholder")}
        filters={[
          { key: "moderationStatus", label: tL("allModerationStates"), options: [{ value: "ACTIVE", label: "ACTIVE" }, { value: "PAUSED", label: "PAUSED" }, { value: "REMOVED", label: "REMOVED" }] },
          { key: "district", label: t("allDistricts"), options: ["GASABO", "KICUKIRO", "NYARUGENGE", "MUSANZE", "RUBAVU", "HUYE"].map((d) => ({ value: d, label: d })) },
        ]}
        selectedFilters={{ moderationStatus: moderationFilter, district: districtFilter }}
        onFilterChange={(key, value) => { setPage(1); if (key === "moderationStatus") setModerationFilter(value); if (key === "district") setDistrictFilter(value); }}
        onReset={resetFilters}
      />
      {query.isLoading || query.isError ? (
        <AdminQueryState isLoading={query.isLoading} isError={query.isError} onRetry={() => void query.refetch()} />
      ) : (
        <div className="space-y-4">
          <AdminEntityTable items={items} columns={columns} getRowKey={(p) => p.id} itemLabel={t("itemLabel")} onResetEmpty={resetFilters} disableClientPagination />
          {query.data && query.data.totalProperties > 0 ? (
            <Pagination currentPage={query.data.currentPage} totalPages={Math.max(1, query.data.totalPages)} onPageChange={setPage} totalItems={query.data.totalProperties} itemsPerPage={PAGE_SIZE} itemLabel={t("itemLabel")} />
          ) : null}
        </div>
      )}
    </AdminShellSection>
  );
}
