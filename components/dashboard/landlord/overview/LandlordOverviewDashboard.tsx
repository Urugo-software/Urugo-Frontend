"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import SectionError from "@/components/shared/SectionError";
import SectionLoading from "@/components/shared/SectionLoading";
import {
  useLandlordDashboardStats,
  useLandlordListingOverview,
} from "@/hooks/query/landlord-dashboard.hooks";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import type { AppLocale } from "@/i18n/config";
import { formatNumberLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { toLandlordServiceMode } from "@/mappers/landlord-plan.mapper";
import type { AttentionItem, MonthlyCollectionPoint } from "@/types/landlord";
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
  const sessionQ = useAuthSession();
  const sessionReady = !sessionQ.isLoading;
  const serviceMode = toLandlordServiceMode(sessionQ.data?.selectedLandlordPlan) ?? "managed";
  const isListingOnly = sessionReady && serviceMode === "listing_only";
  const isManaged = sessionReady && serviceMode !== "listing_only";

  const statsQ = useLandlordDashboardStats(isManaged);
  const listing = useLandlordListingOverview(isListingOnly);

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
    const pendingViewings = stats?.schedules.pending ?? 0;
    if (pendingViewings > 0) {
      items.push({ id: "att-viewings", title: t(pendingViewings === 1 ? "attention.pendingViewingsSingle" : "attention.pendingViewingsPlural", { count: pendingViewings }), count: pendingViewings, actionText: t("attention.manageViewings"), href: "/landlord/viewings", type: "pending_viewing" });
    }
    return items;
  }, [fin?.summary.pendingClaimsCount, serviceMode, stats, t]);

  if (!sessionReady) return <SectionLoading message={tFin("loading")} />;
  if (isManaged && statsQ.isLoading) return <SectionLoading message={tFin("loading")} />;
  if (isManaged && statsQ.isError) return <SectionError message={tFin("loadError")} onRetry={() => void statsQ.refetch()} />;
  if (isListingOnly && listing.isLoading) return <SectionLoading message={t("listingLoading")} />;
  if (isListingOnly && listing.isAllError) return <SectionError message={t("listingLoadError")} onRetry={listing.retryAll} />;

  const s = fin?.summary;
  const m = listing.metrics;
  const kpiCards: OverviewStatCardItem[] = isListingOnly
    ? [
        { label: t("kpis.activeListings"), value: listing.propertiesError ? "—" : formatNumberLocalized(m.publishedListings, locale), helper: listing.propertiesError ? t("kpis.loadErrorHelper") : t("kpis.activeListingsHelper", { total: m.totalListings, draft: m.draftListings, rented: m.rentedListings }), href: "/landlord/properties" },
        { label: t("kpis.totalListings"), value: listing.propertiesError ? "—" : formatNumberLocalized(m.totalListings, locale), helper: listing.propertiesError ? t("kpis.loadErrorHelper") : t("kpis.totalListingsHelper", { paused: m.pausedListings, archived: m.archivedListings }), href: "/landlord/properties" },
        { label: t("kpis.pendingInquiries"), value: listing.inquiriesError ? "—" : formatNumberLocalized(m.pendingInquiries, locale), helper: listing.inquiriesError ? t("kpis.loadErrorHelper") : t("kpis.pendingInquiriesHelper", { total: m.totalInquiries }), href: "/landlord/inquiries", accent: !listing.inquiriesError && m.pendingInquiries > 0 ? "warning" : "default" },
        { label: t("kpis.pendingViewings"), value: listing.viewingsError ? "—" : formatNumberLocalized(m.pendingViewings, locale), helper: listing.viewingsError ? t("kpis.loadErrorHelper") : t("kpis.pendingViewingsHelper", { confirmed: m.confirmedViewings }), href: "/landlord/viewings", accent: !listing.viewingsError && m.pendingViewings > 0 ? "warning" : "default" },
      ]
    : [
        { label: tFin("totalCollected"), value: formatRwfLocalized(s?.totalCollected ?? 0, locale), helper: tFin("totalCollectedHelper", { paid: s?.obligations.paid ?? 0 }), href: "/landlord/payments", accent: "success" },
        { label: tFin("outstandingBalance"), value: formatRwfLocalized(s?.outstandingDueBalance ?? s?.overdueBalance ?? 0, locale), helper: tFin("outstandingHelper", { partial: s?.obligations.partiallyPaid ?? 0, unpaid: s?.obligations.unpaid ?? 0 }), href: "/landlord/payments" },
        { label: tFin("overdueBalance"), value: formatRwfLocalized(s?.overdueBalance ?? 0, locale), helper: tFin("overdueHelper", { overdue: s?.obligations.overdue ?? 0, suspended: s?.obligations.suspended ?? 0 }), href: "/landlord/payments", accent: (s?.overdueBalance ?? 0) > 0 ? "danger" : "default" },
        { label: tFin("pendingClaims"), value: formatRwfLocalized(s?.pendingClaimsAmount ?? 0, locale), helper: tFin("pendingClaimsHelper", { count: s?.pendingClaimsCount ?? 0 }), href: "/landlord/payments", accent: (s?.pendingClaimsCount ?? 0) > 0 ? "warning" : "default" },
      ];

  return (
    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto bg-surface/30 p-4 pb-16 sm:p-8 sm:pb-20 md:p-10 md:pb-24">
      <LandlordGreetingHeader name={sessionQ.data?.name ?? ""} serviceMode={serviceMode} />
      <OverviewStatGrid items={kpiCards} textSize={isListingOnly ? "listing" : "default"} />
      {isListingOnly ? (
        <ListingOverviewPanels
          metrics={m}
          inquiries={listing.recentInquiries}
          viewings={listing.recentViewings}
          propertiesError={listing.propertiesError}
          inquiriesError={listing.inquiriesError}
          viewingsError={listing.viewingsError}
          onRetryProperties={listing.retryProperties}
          onRetryInquiries={listing.retryInquiries}
          onRetryViewings={listing.retryViewings}
        />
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
