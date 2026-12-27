"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AdminOverviewDateRange } from "@/data/admin-overview-fixtures";
import { AdminAttentionPanel } from "./AdminAttentionPanel";
import { AdminBusinessPerformanceChart } from "./AdminBusinessPerformanceChart";
import { AdminGeographyPanel } from "./AdminGeographyPanel";
import { AdminRecentPayments } from "./AdminRecentPayments";
import { AdminCoreMetricsGrid } from "./overview/AdminCoreMetricsGrid";
import { AdminFinancialSummaryCards } from "./overview/AdminFinancialSummaryCards";
import { AdminRecentActivityPanel } from "./overview/AdminRecentActivityPanel";
import { AdminRecentAuditPanel } from "./overview/AdminRecentAuditPanel";
import { AdminRentComparisonChart } from "./overview/AdminRentComparisonChart";
import { AdminStatusDistributionPanel } from "./overview/AdminStatusDistributionPanel";
import { AdminShellSection } from "./shared/AdminShellSection";

export function AdminOverview() {
  const t = useTranslations("admin.overview");
  const [dateRange, setDateRange] = useState<AdminOverviewDateRange>("6m");

  return (
    <AdminShellSection
      title={t("title")}
      description={t("description")}
      action={
        <div className="grid w-full grid-cols-1 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <Select value={dateRange} onValueChange={(value) => setDateRange(value as AdminOverviewDateRange)}>
            <SelectTrigger aria-label={t("dateRangeAria")} className="h-10 w-full gap-1.5 rounded-none border-line bg-white text-xs font-semibold text-ink sm:h-9 sm:w-[165px]">
              <Calendar aria-hidden="true" className="size-3.5 text-faint" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-none">
              <SelectItem value="30d">{t("range30d")}</SelectItem>
              <SelectItem value="90d">{t("range90d")}</SelectItem>
              <SelectItem value="6m">{t("range6m")}</SelectItem>
            </SelectContent>
          </Select>
          <Link href="/admin/approvals" className="inline-flex h-10 w-full items-center justify-center border border-brand bg-brand px-4 text-xs font-semibold text-white hover:bg-brand/90 sm:h-9 sm:w-auto">
            {t("openApprovals")}
          </Link>
        </div>
      }
    >
      <AdminFinancialSummaryCards dateRange={dateRange} />
      <AdminCoreMetricsGrid dateRange={dateRange} />
      <AdminRentComparisonChart dateRange={dateRange} />

      <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,1fr)]">
        <AdminBusinessPerformanceChart dateRange={dateRange} />
        <AdminGeographyPanel />
      </div>

      <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <AdminAttentionPanel />
        <AdminStatusDistributionPanel />
      </div>

      <AdminRecentPayments />

      <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <AdminRecentActivityPanel />
        <AdminRecentAuditPanel />
      </div>
    </AdminShellSection>
  );
}
