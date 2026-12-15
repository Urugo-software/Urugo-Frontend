"use client";

import { useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { useRenterDashboardStatsQuery } from "@/hooks/query/renter-payments.hooks";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import { useRenterWorkspace } from "@/store/renter-workspace.store";
import { isIssueActionable } from "@/utils/rental-debt";
import { RenterFinancialSummarySection } from "./RenterFinancialSummarySection";
import { RenterGreetingHeader } from "./RenterGreetingHeader";
import { RenterMaintenanceSummaryCard } from "./RenterMaintenanceSummaryCard";
import { RenterQuickActionsCard } from "./RenterQuickActionsCard";
import { RenterRecentPaymentActivityCard } from "./RenterRecentPaymentActivityCard";
import { RenterRecentUpdatesCard } from "./RenterRecentUpdatesCard";

export function RenterOverviewDashboard() {
  const t = useTranslations("renter.overview.financials");
  const statsQ = useRenterDashboardStatsQuery();
  const profile = useRenterWorkspace((s) => s.profile);
  const property = useRenterWorkspace((s) => s.property);
  const maintenance = useRenterWorkspace((s) => s.maintenance);
  const notifications = useRenterWorkspace((s) => s.notifications);
  const issues = useLandlordWorkspace((s) => s.issues);

  if (statsQ.isLoading) return <SectionLoading message={t("loading")} />;
  if (statsQ.isError || !statsQ.data) {
    return <SectionError message={t("loadError")} onRetry={() => void statsQ.refetch()} />;
  }

  const activeMaintenance = maintenance.filter(
    (m) => m.status === "Pending" || m.status === "In Progress",
  ).length;
  const myActionableIssues = issues.filter(
    (i) =>
      (i.renterName.toLowerCase() === profile.name.toLowerCase() || i.id === "iss-501") &&
      isIssueActionable(i.status),
  ).length;
  const hasOutstandingRent = statsQ.data.summary.totalOutstandingBalance > 0;

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <RenterGreetingHeader
        name={profile.name}
        avatar={profile.avatar}
        unitNumber={property.unitNumber}
        propertyName={statsQ.data.leases[0]?.propertyTitle ?? profile.propertyName}
        hasPendingRent={hasOutstandingRent}
      />

      <RenterFinancialSummarySection data={statsQ.data} />
      <RenterRecentPaymentActivityCard payments={statsQ.data.recentPayments} />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <RenterMaintenanceSummaryCard count={activeMaintenance} />
        <RenterRecentUpdatesCard notifications={notifications} actionableIssuesCount={myActionableIssues} />
      </div>

      <RenterQuickActionsCard />
    </div>
  );
}
