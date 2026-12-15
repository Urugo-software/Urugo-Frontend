"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import { useLandlordDashboardStats } from "@/hooks/query/landlord-dashboard.hooks";
import type { AppLocale } from "@/i18n/config";
import { formatNumberLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { useLandlordProperties } from "@/store/landlord-properties.store";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import type { AttentionItem, MonthlyCollectionPoint } from "@/types/landlord";
import { computeListingOnlyStats } from "@/utils/landlord-metrics";
import { LandlordAttentionCard } from "./LandlordAttentionCard";
import { LandlordGreetingHeader } from "./LandlordGreetingHeader";
import { LandlordRecentFinancialActivityCard } from "./LandlordRecentFinancialActivityCard";
import { ListingOverviewPanels } from "./ListingOverviewPanels";
import { OverviewStatGrid, type OverviewStatCardItem } from "./OverviewStatGrid";
import { RentCollectionChart } from "./RentCollectionChart";
import { TenancyStatusDonutChart } from "./TenancyStatusDonutChart";

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function LandlordOverviewDashboard() {
  const t = useTranslations("landlord.overview");
  const tFin = useTranslations("landlord.overview.financials");
  const locale = useLocale() as AppLocale;
  const { properties } = useLandlordProperties();
  const { serviceMode, profile, inquiries, viewings } = useLandlordWorkspace();
  const statsQ = useLandlordDashboardStats(serviceMode !== "listing_only");

  const listingStats = useMemo(
    () => computeListingOnlyStats({ properties, inquiries, viewings }),
    [inquiries, properties, viewings],
  );
  const stats = statsQ.data;
  const fin = stats?.financials;

  const chartData: MonthlyCollectionPoint[] = useMemo(
    () => (fin?.monthlyTrend ?? []).map((pt) => ({ month: SHORT_MONTHS[pt.billingMonth - 1] ?? pt.monthKey, expectedRwf: pt.expectedAmount, collectedRwf: pt.collectedAmount })),
    [fin?.monthlyTrend],
  );

  const attentionItems = useMemo<AttentionItem[]>(() => {
    const items: AttentionItem[] = [];
    const pendingCount = fin?.summary.pendingClaimsCount ?? 0;
    if (serviceMode === "managed" && pendingCount > 0) {
      items.push({ id: "att-payments", title: t(pendingCount === 1 ? "attention.pendingPaymentsSingle" : "attention.pendingPaymentsPlural", { count: pendingCount }), count: pendingCount, actionText: t("attention.reviewPayments"), href: "/landlord/payments", type: "pending_payment" });
    }
    const actionableDebt = stats?.debtReports.actionable ?? 0;
    if (serviceMode === "managed" && actionableDebt > 0) {
      items.push({ id: "att-debt", title: t(actionableDebt === 1 ? "attention.openIssuesSingle" : "attention.openIssuesPlural", { count: actionableDebt }), count: actionableDebt, actionText: t("attention.reviewCase"), href: "/landlord/renter-history", type: "disputed_issue" });
    }
    const pendingViewings = stats?.schedules.pending ?? listingStats.pendingViewings;
    if (pendingViewings > 0) {
      items.push({ id: "att-viewings", title: t(pendingViewings === 1 ? "attention.pendingViewingsSingle" : "attention.pendingViewingsPlural", { count: pendingViewings }), count: pendingViewings, actionText: t("attention.manageViewings"), href: "/landlord/viewings", type: "pending_viewing" });
    }
    return items;
  }, [fin?.summary.pendingClaimsCount, listingStats.pendingViewings, serviceMode, stats, t]);

  if (serviceMode !== "listing_only" && statsQ.isLoading) return <SectionLoading message={tFin("loading")} />;
  if (serviceMode !== "listing_only" && statsQ.isError) return <SectionError message={tFin("loadError")} onRetry={() => void statsQ.refetch()} />;

  const s = fin?.summary;
  const kpiCards: OverviewStatCardItem[] =
    serviceMode === "listing_only"
      ? [
          { label: t("kpis.activeListings"), value: String(listingStats.publishedListings), helper: t("kpis.activeListingsHelper", { total: listingStats.totalListings, draft: listingStats.draftListings, rented: listingStats.rentedListings }), href: "/landlord/properties" },
          { label: t("kpis.listingViews"), value: formatNumberLocalized(listingStats.totalViews, locale), helper: t("kpis.listingViewsHelper"), href: "/landlord/properties" },
          { label: t("kpis.pendingInquiries"), value: String(listingStats.pendingInquiries), helper: t("kpis.pendingInquiriesHelper", { total: listingStats.totalInquiries }), href: "/landlord/inquiries", accent: listingStats.pendingInquiries > 0 ? "warning" : "default" },
          { label: t("kpis.pendingViewings"), value: String(listingStats.pendingViewings), helper: t("kpis.pendingViewingsHelper", { confirmed: listingStats.confirmedViewings }), href: "/landlord/viewings", accent: listingStats.pendingViewings > 0 ? "warning" : "default" },
        ]
      : [
          { label: tFin("totalCollected"), value: formatRwfLocalized(s?.totalCollected ?? 0, locale), helper: tFin("totalCollectedHelper", { paid: s?.obligations.paid ?? 0 }), href: "/landlord/payments", accent: "success" },
          { label: tFin("outstandingBalance"), value: formatRwfLocalized(s?.totalOutstandingBalance ?? 0, locale), helper: tFin("outstandingHelper", { partial: s?.obligations.partiallyPaid ?? 0, unpaid: s?.obligations.unpaid ?? 0 }), href: "/landlord/payments" },
          { label: tFin("overdueBalance"), value: formatRwfLocalized(s?.overdueBalance ?? 0, locale), helper: tFin("overdueHelper", { overdue: s?.obligations.overdue ?? 0, suspended: s?.obligations.suspended ?? 0 }), href: "/landlord/payments", accent: (s?.overdueBalance ?? 0) > 0 ? "danger" : "default" },
          { label: tFin("pendingClaims"), value: formatRwfLocalized(s?.pendingClaimsAmount ?? 0, locale), helper: tFin("pendingClaimsHelper", { count: s?.pendingClaimsCount ?? 0 }), href: "/landlord/payments", accent: (s?.pendingClaimsCount ?? 0) > 0 ? "warning" : "default" },
        ];

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <LandlordGreetingHeader name={profile.fullName} serviceMode={serviceMode} />
      <OverviewStatGrid items={kpiCards} textSize={serviceMode === "listing_only" ? "listing" : "default"} />
      {serviceMode === "listing_only" ? (
        <ListingOverviewPanels stats={listingStats} inquiries={inquiries} viewings={viewings} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2"><RentCollectionChart data={chartData} /></div>
            <LandlordAttentionCard items={attentionItems} />
          </div>
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2"><LandlordRecentFinancialActivityCard activities={fin?.recentActivity ?? []} /></div>
            <TenancyStatusDonutChart overview={{ active: stats?.leases.active ?? 0, endingSoon: stats?.leases.pending ?? 0, pendingClosure: Math.max(0, (stats?.leases.total ?? 0) - (stats?.leases.active ?? 0) - (stats?.leases.pending ?? 0)), total: stats?.leases.total ?? 0 }} />
          </div>
        </>
      )}
    </div>
  );
}
