import { useLocale, useTranslations } from "next-intl";
import {
  ADMIN_CORE_METRICS_BY_RANGE,
  type AdminOverviewDateRange,
} from "@/data/admin-overview-fixtures";
import type { AppLocale } from "@/i18n/config";
import { formatNumberLocalized, formatRwfLocalized } from "@/i18n/formatting";
import { AdminStatGrid, type AdminStatCardItem } from "../shared/AdminStatGrid";

interface Props {
  dateRange: AdminOverviewDateRange;
}

export function AdminCoreMetricsGrid({ dateRange }: Props) {
  const t = useTranslations("admin.overview.coreMetrics");
  const locale = useLocale() as AppLocale;
  const m = ADMIN_CORE_METRICS_BY_RANGE[dateRange];

  const items: AdminStatCardItem[] = [
    { label: t("totalCustomers"), value: formatNumberLocalized(m.totalCustomers, locale), helper: t("totalCustomersHelper"), href: "/admin/users" },
    { label: t("activeLandlords"), value: formatNumberLocalized(m.activeLandlords, locale), helper: t("activeLandlordsHelper"), href: "/admin/users" },
    { label: t("activeRenters"), value: formatNumberLocalized(m.activeRenters, locale), helper: t("activeRentersHelper"), href: "/admin/users" },
    { label: t("activeLeases"), value: formatNumberLocalized(m.activeLeases, locale), helper: t("activeLeasesHelper"), href: "/admin/leases" },
    { label: t("publishedProperties"), value: formatNumberLocalized(m.publishedProperties, locale), helper: t("publishedPropertiesHelper"), href: "/admin/properties" },
    { label: t("rentCollected"), value: formatRwfLocalized(m.rentCollectedRwf, locale), helper: t("rentCollectedHelper"), href: "/admin/payments", accent: "success" },
    { label: t("outstandingRent"), value: formatRwfLocalized(m.outstandingRentRwf, locale), helper: t("outstandingRentHelper"), href: "/admin/payments", accent: m.outstandingRentRwf > 0 ? "warning" : "default" },
    { label: t("pendingClaims"), value: formatNumberLocalized(m.pendingPaymentClaims, locale), helper: t("pendingClaimsHelper"), href: "/admin/payments", accent: m.pendingPaymentClaims > 0 ? "warning" : "default" },
  ];

  return (
    <section aria-labelledby="admin-core-metrics-heading" className="space-y-4">
      <h3 id="admin-core-metrics-heading" className="text-xs font-semibold uppercase tracking-wider text-faint">
        {t("sectionTitle")}
      </h3>
      <AdminStatGrid items={items} columns={4} />
    </section>
  );
}
