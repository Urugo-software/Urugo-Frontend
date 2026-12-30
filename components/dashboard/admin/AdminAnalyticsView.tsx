"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";
import { useTranslations } from "next-intl";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLiveAdminAnalyticsReportQuery } from "@/hooks/query/admin-platform.hooks";
import { AdminLiveRentComparisonChart } from "./overview/AdminLiveRentComparisonChart";
import { AdminLiveGeographyCard } from "./overview/AdminLiveGeographyCard";
import { AnalyticsActivitySection } from "./analytics/AnalyticsActivitySection";
import { AnalyticsExecutiveSummary } from "./analytics/AnalyticsExecutiveSummary";
import { AnalyticsLeaseSection } from "./analytics/AnalyticsLeaseSection";
import { AnalyticsPaymentSection } from "./analytics/AnalyticsPaymentSection";
import { AnalyticsPropertySection } from "./analytics/AnalyticsPropertySection";
import { AnalyticsUserGrowthSection } from "./analytics/AnalyticsUserGrowthSection";
import { AdminQueryState } from "./shared/AdminQueryState";
import { AdminShellSection } from "./shared/AdminShellSection";

export function AdminAnalyticsView() {
  const t = useTranslations("admin.analytics");
  const tR = useTranslations("admin.analyticsReport");
  const tL = useTranslations("admin.live");
  const [range, setRange] = useState<"30d" | "90d" | "6m" | "12m">("6m");
  const query = useLiveAdminAnalyticsReportQuery(range);
  const report = query.data;

  return (
    <AdminShellSection
      title={t("title")}
      description={t("description")}
      action={
        <Select value={range} onValueChange={(v) => setRange(v as "30d" | "90d" | "6m" | "12m")}>
          <SelectTrigger aria-label={tR("rangeAria")} className="h-9 w-full justify-center gap-1.5 rounded-none border-line bg-white text-xs font-semibold text-ink sm:w-[160px] sm:justify-between">
            <Calendar aria-hidden="true" className="size-3.5 shrink-0 text-faint" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-none">
            <SelectItem value="30d">{tL("range30d")}</SelectItem>
            <SelectItem value="90d">{tL("range90d")}</SelectItem>
            <SelectItem value="6m">{tL("range6m")}</SelectItem>
            <SelectItem value="12m">{tR("range12m")}</SelectItem>
          </SelectContent>
        </Select>
      }
    >
      {query.isLoading || query.isError || !report ? (
        <AdminQueryState isLoading={query.isLoading} isError={query.isError || !report} onRetry={() => void query.refetch()} />
      ) : (
        <div className="space-y-7">
          <AnalyticsExecutiveSummary report={report} />
          <AdminLiveRentComparisonChart points={report.rentCollection.monthly} />
          <AnalyticsUserGrowthSection report={report} />
          <AnalyticsPropertySection report={report} />
          <AnalyticsLeaseSection report={report} />
          <AnalyticsPaymentSection report={report} />
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <AdminLiveGeographyCard
              analytics={{
                range: report.range === "12m" ? "6m" : report.range,
                periodStart: report.periodStart,
                periodEnd: report.periodEnd,
                usersCreated: report.summary.newUsers.current,
                propertiesCreated: report.summary.newProperties.current,
                leasesCreated: report.summary.newLeases.current,
                moderationReportsCreated: 0,
                debtReportsCreated: 0,
                paymentsByStatus: report.paymentPerformance.byStatus,
                propertiesByDistrict: report.propertyPerformance.byDistrict.map((d) => ({ district: d.location, count: d.count })),
                propertiesByCity: report.propertyPerformance.byCity.map((c) => ({ city: c.location, count: c.count })),
              }}
            />
            <AnalyticsActivitySection report={report} />
          </div>
        </div>
      )}
    </AdminShellSection>
  );
}
