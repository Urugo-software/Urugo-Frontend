import { useQuery } from "@tanstack/react-query";
import { getLandlordDashboardStats } from "@/lib/api/landlord-dashboard.api";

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
