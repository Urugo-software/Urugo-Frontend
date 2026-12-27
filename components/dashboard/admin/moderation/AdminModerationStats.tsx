import { useLocale, useTranslations } from "next-intl";
import type { PropertyModerationReport } from "@/data/admin-moderation-fixtures";
import type { AppLocale } from "@/i18n/config";
import { formatNumberLocalized } from "@/i18n/formatting";
import { AdminStatGrid, type AdminStatCardItem } from "../shared/AdminStatGrid";

export function AdminModerationStats({ reports }: { reports: readonly PropertyModerationReport[] }) {
  const t = useTranslations("admin.moderation.phase1.stats");
  const locale = useLocale() as AppLocale;

  const openCount = reports.filter((r) => r.status === "Open").length;
  const underReviewCount = reports.filter((r) => r.status === "Under Review").length;
  const escalatedCount = reports.filter((r) => r.status === "Escalated").length;
  const resolvedCount = reports.filter((r) => r.status === "Resolved" || r.status === "Dismissed").length;

  const items: AdminStatCardItem[] = [
    { label: t("open"), value: formatNumberLocalized(openCount, locale), helper: t("openHelper"), accent: openCount > 0 ? "warning" : "default" },
    { label: t("underReview"), value: formatNumberLocalized(underReviewCount, locale), helper: t("underReviewHelper") },
    { label: t("escalated"), value: formatNumberLocalized(escalatedCount, locale), helper: t("escalatedHelper"), accent: escalatedCount > 0 ? "danger" : "default" },
    { label: t("resolved"), value: formatNumberLocalized(resolvedCount, locale), helper: t("resolvedHelper"), accent: "success" },
  ];

  return <AdminStatGrid items={items} columns={4} />;
}
