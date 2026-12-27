import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatNumberLocalized } from "@/i18n/formatting";
import type { AdminLeaseRecord } from "@/types/admin";
import { AdminStatGrid, type AdminStatCardItem } from "../shared/AdminStatGrid";

export function AdminLeasesStats({ leases }: { leases: readonly AdminLeaseRecord[] }) {
  const t = useTranslations("admin.leases.stats");
  const locale = useLocale() as AppLocale;

  const active = leases.filter((l) => l.status === "Active").length;
  const endingSoon = leases.filter((l) => l.status === "Ending Soon").length;
  const draftPending = leases.filter((l) => l.status === "Draft").length;
  const closedExpired = leases.filter((l) => l.status === "Closed" || l.status === "Expired").length;

  const items: AdminStatCardItem[] = [
    { label: t("active"), value: formatNumberLocalized(active, locale), helper: t("activeHelper"), accent: "success" },
    { label: t("endingSoon"), value: formatNumberLocalized(endingSoon, locale), helper: t("endingSoonHelper"), accent: endingSoon > 0 ? "warning" : "default" },
    { label: t("draftPending"), value: formatNumberLocalized(draftPending, locale), helper: t("draftPendingHelper") },
    { label: t("closedExpired"), value: formatNumberLocalized(closedExpired, locale), helper: t("closedExpiredHelper") },
  ];

  return <AdminStatGrid items={items} columns={4} />;
}
