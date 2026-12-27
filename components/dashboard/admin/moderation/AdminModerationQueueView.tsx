"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { countReportsByProperty, type PropertyModerationReport } from "@/data/admin-moderation-fixtures";
import { getModerationReportsSnapshot, subscribeModerationReports } from "@/data/admin-moderation-store";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminEntityTable, type AdminTableColumn } from "../shared/AdminEntityTable";
import { AdminFilterBar } from "../shared/AdminFilterBar";
import { AdminShellSection } from "../shared/AdminShellSection";
import { AdminModerationStats } from "./AdminModerationStats";

const STATUS_OPTIONS = ["Open", "Under Review", "Escalated", "Resolved", "Dismissed"].map((v) => ({ value: v, label: v }));
const CATEGORY_OPTIONS = [
  "Misleading Information",
  "Duplicate Listing",
  "Fraud / Scam",
  "Inappropriate Content",
  "Unavailable Property",
].map((v) => ({ value: v, label: v }));

export function AdminModerationQueueView() {
  const t = useTranslations("admin.moderation");
  const tP = useTranslations("admin.moderation.phase1");
  const reports = useSyncExternalStore(
    subscribeModerationReports,
    getModerationReportsSnapshot,
    getModerationReportsSnapshot,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      const matchStatus = !statusFilter || r.status === statusFilter;
      const matchCategory = !categoryFilter || r.category === categoryFilter;
      const matchQuery =
        !q ||
        [r.id, r.propertyTitle, r.propertyId, r.landlordName, r.reporterLabel].some((v) =>
          v.toLowerCase().includes(q),
        );
      return matchStatus && matchCategory && matchQuery;
    });
  }, [reports, searchQuery, statusFilter, categoryFilter]);

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("");
    setCategoryFilter("");
  };

  const columns: AdminTableColumn<PropertyModerationReport>[] = [
    {
      key: "id",
      header: t("colId"),
      render: (r) => (
        <Link href={`/admin/moderation/${encodeURIComponent(r.id)}`} className="font-semibold tabular-nums text-brand-blue hover:underline">
          {r.id}
        </Link>
      ),
    },
    {
      key: "property",
      header: tP("colProperty"),
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.propertyTitle}</p>
          <p className="text-xs text-body">{r.propertyId}{r.isPossibleDuplicate ? ` · ${tP("duplicateBadge")}` : ""}</p>
        </div>
      ),
    },
    { key: "category", header: tP("colCategory"), render: (r) => <span className="text-body">{r.category}</span> },
    {
      key: "count",
      header: tP("colReportsCount"),
      render: (r) => <span className="font-semibold tabular-nums text-ink">{countReportsByProperty(reports, r.propertyId)}</span>,
    },
    { key: "reporter", header: t("colReporter"), render: (r) => <span className="text-body">{r.reporterLabel}</span> },
    { key: "status", header: t("colStatus"), render: (r) => <StatusBadge label={r.status} tone={getAdminStatusTone(r.status)} /> },
    { key: "date", header: tP("colDate"), render: (r) => <span className="tabular-nums text-body">{r.submittedAt}</span> },
    {
      key: "action",
      header: tP("colAction"),
      render: (r) => (
        <Link href={`/admin/moderation/${encodeURIComponent(r.id)}`} className="text-xs font-semibold text-brand-blue hover:underline">
          {tP("viewAction")}
        </Link>
      ),
    },
  ];

  return (
    <AdminShellSection title={t("title")} description={t("description")}>
      <AdminModerationStats reports={reports} />
      <AdminFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={t("searchPlaceholder")}
        searchLabel={t("searchPlaceholder")}
        filters={[
          { key: "status", label: t("allStatuses"), options: STATUS_OPTIONS },
          { key: "category", label: tP("allCategories"), options: CATEGORY_OPTIONS },
        ]}
        selectedFilters={{ status: statusFilter, category: categoryFilter }}
        onFilterChange={(key, val) => (key === "status" ? setStatusFilter(val) : setCategoryFilter(val))}
        onReset={resetFilters}
      />
      <AdminEntityTable items={filtered} columns={columns} getRowKey={(r) => r.id} itemLabel={t("itemLabel")} onResetEmpty={resetFilters} />
    </AdminShellSection>
  );
}
