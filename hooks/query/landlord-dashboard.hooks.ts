import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLandlordInquiries } from "@/hooks/query/landlord-inquiries.hooks";
import { useLandlordPropertyCollection } from "@/hooks/query/landlord-properties.hooks";
import { useLandlordViewings } from "@/hooks/query/landlord-viewings.hooks";
import { getLandlordDashboardStats } from "@/lib/api/landlord-dashboard.api";
import { summarizeListingOverviewMetrics } from "@/utils/landlord-metrics";

export const landlordDashboardKeys = {
  stats: ["landlord-dashboard-stats"] as const,
};

export function useLandlordDashboardStats(enabled = true) {
  return useQuery({
    queryKey: landlordDashboardKeys.stats,
    queryFn: getLandlordDashboardStats,
    enabled,
    staleTime: 20_000,
  });
}

export function useLandlordListingOverview(enabled: boolean) {
  const propertiesQ = useLandlordPropertyCollection(enabled);
  const recentInquiriesQ = useLandlordInquiries({ page: 1, limit: 3 }, enabled);
  const pendingInquiriesQ = useLandlordInquiries(
    { page: 1, limit: 1, status: "NEW" },
    enabled,
  );
  const recentViewingsQ = useLandlordViewings(
    { page: 1, limit: 3 },
    { enabled },
  );
  const pendingViewingsQ = useLandlordViewings(
    { page: 1, limit: 1, status: "Pending" },
    { enabled },
  );
  const confirmedViewingsQ = useLandlordViewings(
    { page: 1, limit: 1, status: "Confirmed" },
    { enabled },
  );

  const metrics = useMemo(
    () =>
      summarizeListingOverviewMetrics({
        properties: propertiesQ.data ?? [],
        totalInquiries: recentInquiriesQ.data?.pagination.total ?? 0,
        pendingInquiries: pendingInquiriesQ.data?.pagination.total ?? 0,
        totalViewings: recentViewingsQ.data?.pagination.total ?? 0,
        pendingViewings: pendingViewingsQ.data?.pagination.total ?? 0,
        confirmedViewings: confirmedViewingsQ.data?.pagination.total ?? 0,
      }),
    [
      confirmedViewingsQ.data?.pagination.total,
      pendingInquiriesQ.data?.pagination.total,
      pendingViewingsQ.data?.pagination.total,
      propertiesQ.data,
      recentInquiriesQ.data?.pagination.total,
      recentViewingsQ.data?.pagination.total,
    ],
  );

  const propertiesError = propertiesQ.isError;
  const inquiriesError = recentInquiriesQ.isError || pendingInquiriesQ.isError;
  const viewingsError =
    recentViewingsQ.isError ||
    pendingViewingsQ.isError ||
    confirmedViewingsQ.isError;
  const isLoading =
    propertiesQ.isLoading ||
    recentInquiriesQ.isLoading ||
    pendingInquiriesQ.isLoading ||
    recentViewingsQ.isLoading ||
    pendingViewingsQ.isLoading ||
    confirmedViewingsQ.isLoading;

  const retryProperties = () => {
    void propertiesQ.refetch();
  };
  const retryInquiries = () => {
    void Promise.all([recentInquiriesQ.refetch(), pendingInquiriesQ.refetch()]);
  };
  const retryViewings = () => {
    void Promise.all([
      recentViewingsQ.refetch(),
      pendingViewingsQ.refetch(),
      confirmedViewingsQ.refetch(),
    ]);
  };
  const retryAll = () => {
    retryProperties();
    retryInquiries();
    retryViewings();
  };

  return {
    metrics,
    recentInquiries: recentInquiriesQ.data?.inquiries ?? [],
    recentViewings: recentViewingsQ.data?.items ?? [],
    isLoading,
    propertiesError,
    inquiriesError,
    viewingsError,
    isAllError: propertiesError && inquiriesError && viewingsError,
    retryProperties,
    retryInquiries,
    retryViewings,
    retryAll,
  };
}
