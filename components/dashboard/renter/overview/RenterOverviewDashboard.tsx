"use client";

import { useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { useRenterDebtReports } from "@/hooks/query/renter-history.hooks";
import { useRenterNotificationsList } from "@/hooks/query/renter-notifications.hooks";
import { useRenterDashboardStatsQuery } from "@/hooks/query/renter-payments.hooks";
import {
  useRenterLeaseDetails,
  useRenterProfile,
} from "@/hooks/query/renter.hooks";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import {
  countActionableRenterDebtReports,
  formatLeasePropertyAddress,
  selectPrimaryRenterLease,
} from "@/utils/renter-core";
import { RenterFinancialSummarySection } from "./RenterFinancialSummarySection";
import { RenterGreetingHeader } from "./RenterGreetingHeader";
import { RenterQuickActionsCard } from "./RenterQuickActionsCard";
import { RenterRecentPaymentActivityCard } from "./RenterRecentPaymentActivityCard";
import { RenterRecentUpdatesCard } from "./RenterRecentUpdatesCard";

export function RenterOverviewDashboard() {
  const t = useTranslations("renter.overview.financials");
  const statsQ = useRenterDashboardStatsQuery();
  const profileQ = useRenterProfile();
  const leasesQ = useRenterLeaseDetails();
  const debtReportsQ = useRenterDebtReports({ page: 1, pageSize: 50 });
  const notificationsQ = useRenterNotificationsList(1, 3);
  const authQ = useAuthSession();

  if (statsQ.isLoading) {
    return <SectionLoading message={t("loading")} />;
  }
  if (statsQ.isError || !statsQ.data) {
    return (
      <SectionError
        message={t("loadError")}
        onRetry={() => {
          void statsQ.refetch();
          void profileQ.refetch();
        }}
      />
    );
  }

  const renterName = profileQ.data?.name ?? authQ.data?.name ?? "";
  const renterAvatar = profileQ.data?.image ?? undefined;
  const primaryLease = selectPrimaryRenterLease(leasesQ.data ?? []);
  const propertyName =
    primaryLease?.property.title ??
    statsQ.data.leases[0]?.propertyTitle ??
    null;
  const propertyLocation = primaryLease
    ? formatLeasePropertyAddress(primaryLease.property)
    : null;
  const actionableIssuesCount = countActionableRenterDebtReports(
    debtReportsQ.data?.items ?? [],
  );
  const hasOutstandingRent =
    (statsQ.data.summary.outstandingDueBalance ?? statsQ.data.summary.overdueBalance) > 0;

  const recentNotifications = (notificationsQ.data?.notifications ?? []).map(
    (n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      date: new Date(n.createdAt).toLocaleDateString(),
      read: n.isRead,
      category: "lease" as const,
      href: n.actionUrl || "/renter/notifications",
    }),
  );

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-surface/30 p-4 pb-12 sm:p-6 md:p-8">
      <div className="mx-auto max-w-6xl space-y-4">
        <RenterGreetingHeader
          name={renterName}
          avatar={renterAvatar}
          propertyName={propertyName}
          propertyLocation={propertyLocation}
          primaryLeaseId={primaryLease?.id ?? statsQ.data.leases[0]?.leaseId ?? null}
          hasPendingRent={hasOutstandingRent}
        />

        <RenterFinancialSummarySection data={statsQ.data} />
        <RenterRecentPaymentActivityCard payments={statsQ.data.recentPayments} />

        <RenterRecentUpdatesCard
          notifications={recentNotifications}
          actionableIssuesCount={actionableIssuesCount}
          isLoadingStanding={debtReportsQ.isLoading}
          hasStandingError={debtReportsQ.isError}
        />

        <RenterQuickActionsCard />
      </div>
    </div>
  );
}
