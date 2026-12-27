/**
 * Isolated demonstration fixtures for the `/admin` Overview redesign.
 * All figures below are SIMULATED for the frontend-first phase and must NOT
 * be presented as live production financial records.
 */

export type AdminOverviewDateRange = "30d" | "90d" | "6m";

export interface AdminWalletSnapshot {
  totalEarnedRwf: number;
  totalWithdrawnRwf: number;
  /** Computed strictly from earned minus withdrawn when supported by records. */
  availableBalanceRwf: number;
  periodLabel: string;
}

export interface AdminRentComparisonPoint {
  month: string;
  expectedRwf: number;
  collectedRwf: number;
}

export interface AdminBusinessPerformancePoint {
  month: string;
  totalRenters: number;
  listedProperties: number;
  earnedRwf: number;
  rentedVolumeRwf: number;
}

export interface AdminOverviewCoreSnapshot {
  totalCustomers: number;
  activeLandlords: number;
  activeRenters: number;
  activeLeases: number;
  publishedProperties: number;
  rentCollectedRwf: number;
  outstandingRentRwf: number;
  pendingPaymentClaims: number;
}

export interface AdminRecentUserItem {
  id: string;
  name: string;
  role: "Landlord" | "Renter";
  registeredAt: string;
  status: string;
}

export interface AdminRecentPropertyItem {
  id: string;
  title: string;
  district: string;
  listedAt: string;
  status: string;
}

export const ADMIN_WALLET_BY_RANGE: Record<AdminOverviewDateRange, AdminWalletSnapshot> = {
  "30d": {
    totalEarnedRwf: 4_850_000,
    totalWithdrawnRwf: 2_100_000,
    availableBalanceRwf: 2_750_000,
    periodLabel: "Last 30 days",
  },
  "90d": {
    totalEarnedRwf: 13_920_000,
    totalWithdrawnRwf: 8_400_000,
    availableBalanceRwf: 5_520_000,
    periodLabel: "Last 90 days",
  },
  "6m": {
    totalEarnedRwf: 26_400_000,
    totalWithdrawnRwf: 19_250_000,
    availableBalanceRwf: 7_150_000,
    periodLabel: "Last 6 months",
  },
};

export const ADMIN_RENT_COMPARISON_SERIES: AdminRentComparisonPoint[] = [
  { month: "Jul", expectedRwf: 74_000_000, collectedRwf: 65_800_000 },
  { month: "Aug", expectedRwf: 79_500_000, collectedRwf: 71_200_000 },
  { month: "Sep", expectedRwf: 82_000_000, collectedRwf: 75_400_000 },
  { month: "Oct", expectedRwf: 86_500_000, collectedRwf: 79_100_000 },
  { month: "Nov", expectedRwf: 90_000_000, collectedRwf: 83_600_000 },
  { month: "Dec", expectedRwf: 94_000_000, collectedRwf: 86_200_000 },
];

export const ADMIN_CORE_METRICS_BY_RANGE: Record<AdminOverviewDateRange, AdminOverviewCoreSnapshot> = {
  "30d": {
    totalCustomers: 1_248,
    activeLandlords: 186,
    activeRenters: 942,
    activeLeases: 784,
    publishedProperties: 612,
    rentCollectedRwf: 86_200_000,
    outstandingRentRwf: 7_800_000,
    pendingPaymentClaims: 18,
  },
  "90d": {
    totalCustomers: 1_248,
    activeLandlords: 186,
    activeRenters: 942,
    activeLeases: 784,
    publishedProperties: 612,
    rentCollectedRwf: 248_900_000,
    outstandingRentRwf: 21_600_000,
    pendingPaymentClaims: 18,
  },
  "6m": {
    totalCustomers: 1_248,
    activeLandlords: 186,
    activeRenters: 942,
    activeLeases: 784,
    publishedProperties: 612,
    rentCollectedRwf: 461_300_000,
    outstandingRentRwf: 44_700_000,
    pendingPaymentClaims: 18,
  },
};

export const ADMIN_RECENT_USERS: AdminRecentUserItem[] = [
  { id: "usr-sim-1", name: "Aline Mukamana", role: "Renter", registeredAt: "26 Dec 2026", status: "Active" },
  { id: "usr-sim-2", name: "Emmanuel Ntaganda", role: "Landlord", registeredAt: "25 Dec 2026", status: "Active" },
  { id: "usr-sim-3", name: "Eric Niyonzima", role: "Landlord", registeredAt: "24 Dec 2026", status: "Pending" },
  { id: "usr-sim-4", name: "Diane Uwase", role: "Renter", registeredAt: "23 Dec 2026", status: "Active" },
];

export const ADMIN_RECENT_PROPERTIES: AdminRecentPropertyItem[] = [
  { id: "UR-10232", title: "Kacyiru View Apartments", district: "Gasabo", listedAt: "26 Dec 2026", status: "Pending" },
  { id: "UR-10231", title: "Kimironko Heights", district: "Gasabo", listedAt: "25 Dec 2026", status: "Verified" },
  { id: "UR-10236", title: "Kibagabaga Residences", district: "Gasabo", listedAt: "24 Dec 2026", status: "Pending" },
  { id: "UR-10237", title: "Kicukiro Family Home", district: "Kicukiro", listedAt: "22 Dec 2026", status: "Needs Info" },
];

export const ADMIN_BUSINESS_PERFORMANCE_SERIES: AdminBusinessPerformancePoint[] = [
  { month: "Jul", totalRenters: 790, listedProperties: 498, earnedRwf: 3_620_000, rentedVolumeRwf: 65_800_000 },
  { month: "Aug", totalRenters: 824, listedProperties: 526, earnedRwf: 3_950_000, rentedVolumeRwf: 71_200_000 },
  { month: "Sep", totalRenters: 851, listedProperties: 549, earnedRwf: 4_180_000, rentedVolumeRwf: 75_400_000 },
  { month: "Oct", totalRenters: 886, listedProperties: 572, earnedRwf: 4_410_000, rentedVolumeRwf: 79_100_000 },
  { month: "Nov", totalRenters: 915, listedProperties: 594, earnedRwf: 4_630_000, rentedVolumeRwf: 83_600_000 },
  { month: "Dec", totalRenters: 942, listedProperties: 612, earnedRwf: 4_850_000, rentedVolumeRwf: 86_200_000 },
];

export function sliceRentComparisonByRange(
  series: readonly AdminRentComparisonPoint[],
  range: AdminOverviewDateRange,
): AdminRentComparisonPoint[] {
  const count = range === "30d" ? 2 : range === "90d" ? 3 : 6;
  return series.slice(-count);
}

export function sliceBusinessPerformanceByRange(
  series: readonly AdminBusinessPerformancePoint[],
  range: AdminOverviewDateRange,
): AdminBusinessPerformancePoint[] {
  const count = range === "30d" ? 2 : range === "90d" ? 3 : 6;
  return series.slice(-count);
}
