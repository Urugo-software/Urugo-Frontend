import api from "@/lib/axios";

export interface PaginationDto {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiAdminUserRow {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  role: string;
  roleMemberships?: Array<{ role: string }>;
  emailVerified: boolean;
  banned: boolean | null;
  banReason?: string | null;
  isActive: boolean;
  lastLogin: string | null;
  createdAt: string;
}

export interface ApiAdminUsersListDto {
  users: ApiAdminUserRow[];
  pagination: { total: number; page: number; limit: number; pages: number };
}

export interface ApiAdminUserStatsDto {
  totalUsers: number;
  activeUsers: number;
  newUsersThisMonth: number;
  newUsersThisWeek: number;
  bannedUsers: number;
  byRole: Record<string, number>;
  userGrowth: number;
}

export interface ApiAdminPropertyRow {
  id: string;
  title: string;
  propety_number: string;
  address: string;
  city: string;
  district: string;
  monthlyRent: number | null;
  property_type: string;
  property_photos: string[];
  isActive: boolean;
  status: string;
  moderationStatus: "ACTIVE" | "PAUSED" | "REMOVED";
  createdAt: string;
  landlordId: string;
  landlord?: { id: string; name: string } | null;
}

export interface ApiAdminPropertiesListDto {
  properties: ApiAdminPropertyRow[];
  totalProperties: number;
  totalPages: number;
  currentPage: number;
}

export interface ApiAdminAuditLogRow {
  id: string;
  adminId: string | null;
  adminName: string | null;
  adminEmail: string | null;
  action: string;
  targetType: string;
  targetId: string;
  affectedData: string | null;
  details: string | null;
  createdAt: string;
}

export interface ApiSystemSettingRow {
  id: string;
  key: string;
  value: string;
  description: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

export interface ApiAdminOverviewDto {
  totalUsers: number;
  roleCounts: Record<string, number>;
  totalProperties: number;
  activeProperties: number;
  moderatedProperties: number;
  activeLeases: number;
  openModerationReports: number;
  paymentSummary: Array<{ status: string; count: number; amountTotal: number }>;
  recentAuditLogs: Array<{
    id: string;
    adminName: string | null;
    action: string;
    targetType: string;
    targetId: string;
    createdAt: string;
  }>;
}

export interface ApiMonthlyRentPointDto {
  billingYear: number;
  billingMonth: number;
  monthKey: string;
  isMonthToDate?: boolean;
  expectedRwf: number;
  collectedRwf: number;
}

export interface ApiDeltaMetricDto {
  current: number;
  previous: number;
  absoluteChange: number;
  percentChange: number | null;
}

export interface ApiAdminAnalyticsReportDto {
  range: "30d" | "90d" | "6m" | "12m";
  timezone: string;
  periodStart: string;
  periodEnd: string;
  previousPeriodStart: string;
  previousPeriodEnd: string;
  summary: {
    newUsers: ApiDeltaMetricDto;
    newProperties: ApiDeltaMetricDto;
    newLeases: ApiDeltaMetricDto;
    collectionRate: number;
    totalExpectedRwf: number;
    totalCollectedRwf: number;
    outstandingObligationsRwf: number;
  };
  userGrowthByMonth: Array<{
    monthKey: string;
    billingYear: number;
    billingMonth: number;
    isMonthToDate: boolean;
    LANDLORD: number;
    RENTER: number;
    HOME_SEEKER: number;
    STAFF: number;
    total: number;
  }>;
  propertyPerformance: {
    totalEligible: number;
    activeVisible: number;
    byMonth: Array<{ monthKey: string; billingYear: number; billingMonth: number; isMonthToDate: boolean; count: number }>;
    byStatus: Array<{ status: string; count: number }>;
    byModerationStatus: Array<{ status: string; count: number }>;
    byDistrict: Array<{ location: string; count: number; percent: number; isOther: boolean }>;
    byCity: Array<{ location: string; count: number; percent: number; isOther: boolean }>;
  };
  leasePerformance: {
    byMonth: Array<{ monthKey: string; billingYear: number; billingMonth: number; isMonthToDate: boolean; count: number }>;
    byStatus: Array<{ status: string; count: number }>;
  };
  rentCollection: {
    monthly: ApiMonthlyRentPointDto[];
    totalExpectedRwf: number;
    totalCollectedRwf: number;
    collectionRate: number;
    outstandingObligationsRwf: number;
  };
  paymentPerformance: {
    byStatus: Array<{ status: string; count: number; amountTotal: number }>;
    byMonth: Array<{
      monthKey: string;
      billingYear: number;
      billingMonth: number;
      isMonthToDate: boolean;
      confirmedCount: number;
      pendingCount: number;
      failedCount: number;
      confirmedRwf: number;
      pendingRwf: number;
      failedRwf: number;
    }>;
  };
  activityByMonth: Array<{
    monthKey: string;
    billingYear: number;
    billingMonth: number;
    isMonthToDate: boolean;
    moderationReports: number;
    debtReports: number;
  }>;
}

export interface ApiAdminAnalyticsDto {
  range: "30d" | "90d" | "6m";
  periodStart: string;
  periodEnd: string;
  usersCreated: number;
  propertiesCreated: number;
  leasesCreated: number;
  moderationReportsCreated: number;
  debtReportsCreated: number;
  paymentsByStatus: Array<{ status: string; count: number; amountTotal: number }>;
  propertiesByDistrict: Array<{ district: string; count: number }>;
  propertiesByCity?: Array<{ city: string; count: number }>;
  monthlyRentComparison?: ApiMonthlyRentPointDto[];
}

export interface ApiAdminLeaseRow {
  id: string;
  status: string;
  startDate: string;
  endDate: string | null;
  monthlyRent: number;
  paymentFrequency: string;
  createdAt: string;
  renter: { id: string; name: string; email: string };
  property: { id: string; title: string; propety_number: string; landlord: { id: string; name: string } };
  billingPauses: Array<{ id: string }>;
}

export interface ApiAdminPaymentRow {
  id: string;
  amount: number;
  status: string;
  paymentType: string;
  paymentMethod: string;
  transactionId: string | null;
  createdAt: string;
  allocatedTotal: number;
  renter: { id: string; name: string };
  lease: { id: string; property: { id: string; title: string; landlord: { id: string; name: string } } };
}

export interface ApiAdminRenterHistoryRow {
  id: string;
  status: string;
  claimedAmount: number;
  explanation: string;
  createdAt: string;
  renter: { id: string; name: string };
  landlord: { id: string; name: string };
  lease: { id: string; property: { id: string; title: string } };
}

export interface ApiAdminNotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  actionUrl: string | null;
  createdAt: string;
}

export async function listAdminUsers(params: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  banned?: string;
  isActive?: string;
}): Promise<ApiAdminUsersListDto> {
  const res = await api.get<{ data: ApiAdminUserRow[]; pagination: ApiAdminUsersListDto["pagination"] }>(
    "/api/admin/user/users-list",
    { params },
  );
  return { users: res.data.data, pagination: res.data.pagination };
}

export async function getAdminUserStats(): Promise<ApiAdminUserStatsDto> {
  const res = await api.get<{ data: ApiAdminUserStatsDto }>("/api/admin/user/stats");
  return res.data.data;
}

export async function getAdminUserDetail(userId: string) {
  const res = await api.get<{ data: ApiAdminUserRow & Record<string, unknown> }>(
    `/api/admin/user/user-details/${encodeURIComponent(userId)}`,
  );
  return res.data.data;
}

export async function banAdminUser(userId: string, reason: string) {
  await api.post(`/api/admin/user/ban-user/${encodeURIComponent(userId)}`, { reason });
}

export async function unbanAdminUser(userId: string) {
  await api.post(`/api/admin/user/unban-user/${encodeURIComponent(userId)}`);
}

export async function listAdminProperties(params: {
  page?: number;
  limit?: number;
  search?: string;
  district?: string;
  moderationStatus?: string;
  landlordId?: string;
}): Promise<ApiAdminPropertiesListDto> {
  const res = await api.get<{ data: ApiAdminPropertiesListDto }>("/api/admin/properties", { params });
  return res.data.data;
}

export async function getAdminPropertyDetail(propertyId: string) {
  const res = await api.get<{ data: ApiAdminPropertyRow & Record<string, unknown> }>(
    `/api/admin/property/${encodeURIComponent(propertyId)}/profile`,
  );
  return res.data.data;
}

export async function toggleAdminPropertyActive(propertyId: string) {
  await api.post(`/api/admin/property/toggle-property-status/${encodeURIComponent(propertyId)}`);
}

export async function listAdminAuditLogs(params: {
  page?: number;
  limit?: number;
  search?: string;
  targetType?: string;
}) {
  const res = await api.get<{ data: { items: ApiAdminAuditLogRow[]; pagination: PaginationDto } }>(
    "/api/admin/audit-logs",
    { params },
  );
  return res.data.data;
}

export async function listAdminSystemSettings() {
  const res = await api.get<{ data: { items: ApiSystemSettingRow[]; allowedKeys: string[] } }>(
    "/api/admin/settings",
  );
  return res.data.data;
}

export async function updateAdminSystemSettings(items: Array<{ key: string; value: string }>) {
  const res = await api.patch<{ data: { items: ApiSystemSettingRow[] } }>(
    "/api/admin/settings",
    { items },
  );
  return res.data.data;
}

export async function fetchLiveAdminOverview() {
  const res = await api.get<{ data: ApiAdminOverviewDto }>("/api/admin/overview");
  return res.data.data;
}

export async function fetchLiveAdminAnalytics(range: "30d" | "90d" | "6m") {
  const res = await api.get<{ data: ApiAdminAnalyticsDto }>("/api/admin/analytics", {
    params: { range },
  });
  return res.data.data;
}

export async function fetchLiveAdminAnalyticsReport(range: "30d" | "90d" | "6m" | "12m") {
  const res = await api.get<{ data: ApiAdminAnalyticsReportDto }>("/api/admin/analytics/report", {
    params: { range },
  });
  return res.data.data;
}

export async function listLiveAdminLeases(params: { page?: number; limit?: number; status?: string; search?: string }) {
  const res = await api.get<{ data: { items: ApiAdminLeaseRow[]; pagination: PaginationDto } }>(
    "/api/admin/leases",
    { params },
  );
  return res.data.data;
}

export async function getLiveAdminLeaseDetail(leaseId: string) {
  const res = await api.get<{ data: Record<string, unknown> }>(
    `/api/admin/leases/${encodeURIComponent(leaseId)}`,
  );
  return res.data.data;
}

export async function listLiveAdminPayments(params: { page?: number; limit?: number; status?: string; search?: string }) {
  const res = await api.get<{
    data: {
      items: ApiAdminPaymentRow[];
      summary: { byStatus: Array<{ status: string; count: number; amountTotal: number }>; allocatedTotal: number };
      pagination: PaginationDto;
    };
  }>("/api/admin/payments", { params });
  return res.data.data;
}

export async function getLiveAdminPaymentDetail(paymentId: string) {
  const res = await api.get<{ data: Record<string, unknown> }>(
    `/api/admin/payments/${encodeURIComponent(paymentId)}`,
  );
  return res.data.data;
}

export async function listLiveAdminRenterHistory(params: { page?: number; limit?: number; status?: string; search?: string }) {
  const res = await api.get<{ data: { items: ApiAdminRenterHistoryRow[]; pagination: PaginationDto } }>(
    "/api/admin/renter-history",
    { params },
  );
  return res.data.data;
}

export async function getLiveAdminRenterHistoryDetail(reportId: string) {
  const res = await api.get<{ data: Record<string, unknown> }>(
    `/api/admin/renter-history/${encodeURIComponent(reportId)}`,
  );
  return res.data.data;
}

export async function listLiveAdminNotifications(params: { page?: number; limit?: number }) {
  const res = await api.get<{
    data: { items: ApiAdminNotificationRow[]; unreadCount: number; pagination: PaginationDto };
  }>("/api/admin/notifications", { params });
  return res.data.data;
}

export async function markLiveAdminNotificationRead(id: string) {
  await api.patch(`/api/admin/notifications/${encodeURIComponent(id)}/read`);
}

export async function markAllLiveAdminNotificationsRead() {
  await api.post("/api/admin/notifications/mark-all-read");
}
