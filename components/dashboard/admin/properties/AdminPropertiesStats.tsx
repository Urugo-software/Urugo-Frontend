import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatNumberLocalized } from "@/i18n/formatting";
import type { AdminPropertyRecord } from "@/types/admin";
import { AdminStatGrid, type AdminStatCardItem } from "../shared/AdminStatGrid";

export function AdminPropertiesStats({ properties }: { properties: readonly AdminPropertyRecord[] }) {
  const t = useTranslations("admin.properties.stats");
  const locale = useLocale() as AppLocale;

  // Keep Published and Verified strictly separate.
  const published = properties.filter((p) => p.listingStatus === "Published").length;
  const pendingVerification = properties.filter((p) => p.verification === "Pending" || p.verification === "Needs Information").length;
  const rejected = properties.filter((p) => p.verification === "Rejected").length;
  const suspended = properties.filter((p) => p.isSuspended).length;

  const items: AdminStatCardItem[] = [
    { label: t("totalProperties"), value: formatNumberLocalized(properties.length, locale), helper: t("totalPropertiesHelper") },
    { label: t("published"), value: formatNumberLocalized(published, locale), helper: t("publishedHelper"), accent: "success" },
    { label: t("pendingVerification"), value: formatNumberLocalized(pendingVerification, locale), helper: t("pendingVerificationHelper"), accent: pendingVerification > 0 ? "warning" : "default" },
    { label: t("rejected"), value: formatNumberLocalized(rejected, locale), helper: t("rejectedHelper"), accent: rejected > 0 ? "danger" : "default" },
    { label: t("suspended"), value: formatNumberLocalized(suspended, locale), helper: t("suspendedHelper"), accent: suspended > 0 ? "danger" : "default" },
  ];

  return <AdminStatGrid items={items} columns={5} />;
}
