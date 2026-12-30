"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar } from "lucide-react";
import { useTranslations } from "next-intl";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLiveAdminAnalyticsQuery, useLiveAdminOverviewQuery } from "@/hooks/query/admin-platform.hooks";
import { AdminLiveDistributionCard } from "./overview/AdminLiveDistributionCard";
import { AdminLiveGeographyCard } from "./overview/AdminLiveGeographyCard";
import { AdminLiveRentComparisonChart } from "./overview/AdminLiveRentComparisonChart";
import { AdminOverviewBottomPanels } from "./overview/AdminOverviewBottomPanels";
import { AdminQueryState } from "./shared/AdminQueryState";
import { AdminShellSection } from "./shared/AdminShellSection";
import { AdminStatGrid } from "./shared/AdminStatGrid";

export function AdminOverview() {
  const t = useTranslations("admin.overview");
  const tL = useTranslations("admin.live");
  const [range, setRange] = useState<"30d" | "90d" | "6m">("6m");
  const overviewQuery = useLiveAdminOverviewQuery();
  const analyticsQuery = useLiveAdminAnalyticsQuery(range);

  if (overviewQuery.isLoading || overviewQuery.isError || !overviewQuery.data) {
    return (
      <AdminShellSection title={t("title")} description={t("description")}>
        <AdminQueryState isLoading={overviewQuery.isLoading} isError={overviewQuery.isError || !overviewQuery.data} onRetry={() => void overviewQuery.refetch()} />
      </AdminShellSection>
    );
  }

  const d = overviewQuery.data;

  return (
    <AdminShellSection
      title={t("title")}
      description={t("description")}
      action={
        <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
          <Select value={range} onValueChange={(v) => setRange(v as "30d" | "90d" | "6m")}>
            <SelectTrigger aria-label={t("dateRangeAria")} className="h-9 w-full justify-center gap-1.5 rounded-none border-line bg-white text-xs font-semibold text-ink sm:w-[160px] sm:justify-between">
              <Calendar aria-hidden="true" className="size-3.5 shrink-0 text-faint" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-none">
              <SelectItem value="30d">{tL("range30d")}</SelectItem>
              <SelectItem value="90d">{tL("range90d")}</SelectItem>
              <SelectItem value="6m">{tL("range6m")}</SelectItem>
            </SelectContent>
          </Select>
          <Link href="/admin/moderation" className="inline-flex h-9 w-full items-center justify-center border border-line bg-white px-3 text-center text-xs font-semibold text-ink hover:bg-surface sm:w-auto sm:px-4">
            {tL("moderationQueue")}
          </Link>
        </div>
      }
    >
      <AdminStatGrid
        items={[
          { label: tL("totalUsers"), value: String(d.totalUsers), helper: tL("registeredAccounts") },
          { label: tL("activeProperties"), value: `${d.activeProperties} / ${d.totalProperties}`, helper: tL("activeAndVisible") },
          { label: tL("activeLeases"), value: String(d.activeLeases), helper: tL("currentlyActive") },
          { label: tL("openModerationReports"), value: String(d.openModerationReports), helper: tL("openReviewEscalated") },
        ]}
      />

      {analyticsQuery.isLoading || analyticsQuery.isError || !analyticsQuery.data ? (
        <AdminQueryState isLoading={analyticsQuery.isLoading} isError={analyticsQuery.isError} onRetry={() => void analyticsQuery.refetch()} />
      ) : (
        <>
          <AdminLiveRentComparisonChart points={analyticsQuery.data.monthlyRentComparison ?? []} />
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <AdminLiveGeographyCard analytics={analyticsQuery.data} />
            <AdminLiveDistributionCard overview={d} />
          </div>
        </>
      )}

      <AdminOverviewBottomPanels overview={d} />
    </AdminShellSection>
  );
}
