"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Pagination } from "@/components/shared/Pagination";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useLiveAdminUserStatsQuery, useLiveAdminUsersQuery } from "@/hooks/query/admin-platform.hooks";
import type { ApiAdminUserRow } from "@/lib/api/admin-platform.api";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminEntityTable, type AdminTableColumn } from "../shared/AdminEntityTable";
import { AdminFilterBar } from "../shared/AdminFilterBar";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminShellSection } from "../shared/AdminShellSection";
import { AdminStatGrid } from "../shared/AdminStatGrid";

const PAGE_SIZE = 15;

export function AdminUsersView() {
  const t = useTranslations("admin.users");
  const tL = useTranslations("admin.live");
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const statsQuery = useLiveAdminUserStatsQuery();
  const listQuery = useLiveAdminUsersQuery({
    page,
    limit: PAGE_SIZE,
    search: searchQuery.trim() || undefined,
    role: roleFilter || undefined,
    banned: statusFilter === "BANNED" ? "true" : statusFilter === "ACTIVE" ? "false" : undefined,
    isActive: statusFilter === "INACTIVE" ? "false" : statusFilter === "ACTIVE" ? "true" : undefined,
  });

  const resetFilters = () => { setPage(1); setSearchQuery(""); setRoleFilter(""); setStatusFilter(""); };
  const users = listQuery.data?.users ?? [];
  const pagination = listQuery.data?.pagination;

  const columns: AdminTableColumn<ApiAdminUserRow>[] = [
    { key: "name", header: t("colName"), render: (u) => <Link href={`/admin/users/${encodeURIComponent(u.id)}`} className="font-semibold text-brand-blue hover:underline">{u.name}</Link> },
    { key: "email", header: t("colEmail"), render: (u) => u.email },
    { key: "role", header: t("colRole"), render: (u) => <span className="font-semibold text-ink">{u.role}</span> },
    { key: "verification", header: t("colVerification"), render: (u) => <StatusBadge label={u.emailVerified ? tL("statusVerified") : tL("statusPending")} tone={getAdminStatusTone(u.emailVerified ? "Verified" : "Pending")} /> },
    { key: "status", header: t("colStatus"), render: (u) => { const toneKey = u.banned ? "Suspended" : u.isActive ? "Active" : "Disabled"; const lbl = u.banned ? tL("statusSuspended") : u.isActive ? tL("statusActive") : tL("statusDisabled"); return <StatusBadge label={lbl} tone={getAdminStatusTone(toneKey)} />; } },
    { key: "activity", header: t("colLastActivity"), render: (u) => <span className="text-body tabular-nums">{u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : "—"}</span> },
  ];

  return (
    <AdminShellSection title={t("title")} description={t("description")}>
      <AdminStatGrid
        items={[
          { label: tL("totalUsers"), value: String(statsQuery.data?.totalUsers ?? "—"), helper: tL("allAccounts") },
          { label: tL("active30d"), value: String(statsQuery.data?.activeUsers ?? "—"), helper: tL("loggedIn30d") },
          { label: tL("newThisMonth"), value: String(statsQuery.data?.newUsersThisMonth ?? "—"), helper: tL("currentMonth") },
          { label: tL("banned"), value: String(statsQuery.data?.bannedUsers ?? "—"), helper: tL("restrictedAccounts") },
        ]}
      />
      <AdminFilterBar
        searchQuery={searchQuery}
        onSearchChange={(val) => { setSearchQuery(val); setPage(1); }}
        searchPlaceholder={t("searchPlaceholder")}
        searchLabel={t("searchPlaceholder")}
        filters={[
          { key: "role", label: t("allRoles"), options: [{ value: "SUPER_ADMIN", label: "SUPER_ADMIN" }, { value: "BUSINESS", label: "BUSINESS" }, { value: "DEVELOPER", label: "DEVELOPER" }, { value: "LANDLORD", label: "LANDLORD" }, { value: "RENTER", label: "RENTER" }, { value: "HOME_SEEKER", label: "HOME_SEEKER" }] },
          { key: "status", label: t("allStatuses"), options: [{ value: "ACTIVE", label: tL("statusActive") }, { value: "BANNED", label: tL("statusBanned") }, { value: "INACTIVE", label: tL("statusInactive") }] },
        ]}
        selectedFilters={{ role: roleFilter, status: statusFilter }}
        onFilterChange={(key, value) => { setPage(1); if (key === "role") setRoleFilter(value); if (key === "status") setStatusFilter(value); }}
        onReset={resetFilters}
      />
      {listQuery.isLoading || listQuery.isError ? (
        <AdminQueryState isLoading={listQuery.isLoading} isError={listQuery.isError} onRetry={() => void listQuery.refetch()} />
      ) : (
        <div className="space-y-4">
          <AdminEntityTable items={users} columns={columns} getRowKey={(u) => u.id} itemLabel={t("itemLabel")} onResetEmpty={resetFilters} disableClientPagination />
          {pagination && pagination.total > 0 ? (
            <Pagination currentPage={pagination.page} totalPages={Math.max(1, pagination.pages)} onPageChange={setPage} totalItems={pagination.total} itemsPerPage={pagination.limit} itemLabel={t("itemLabel")} />
          ) : null}
        </div>
      )}
    </AdminShellSection>
  );
}
