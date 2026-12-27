import { useLocale, useTranslations } from "next-intl";
import type { AdminModerationSummaryCountsDto } from "@/lib/api/admin-moderation.api";
import type { AppLocale } from "@/i18n/config";
import { formatNumberLocalized } from "@/i18n/formatting";
import { AdminStatGrid, type AdminStatCardItem } from "../shared/AdminStatGrid";

export function AdminModerationStats({
  summary,
}: {
  summary: AdminModerationSummaryCountsDto;
}) {
  const t = useTranslations("admin.moderation.phase1.stats");
  const locale = useLocale() as AppLocale;

  const items: AdminStatCardItem[] = [
    {
      label: t("open"),
      value: formatNumberLocalized(summary.openCount, locale),
      helper: t("openHelper"),
      accent: summary.openCount > 0 ? "warning" : "default",
    },
    {
      label: t("underReview"),
      value: formatNumberLocalized(summary.underReviewCount, locale),
      helper: t("underReviewHelper"),
    },
    {
      label: t("escalated"),
      value: formatNumberLocalized(summary.escalatedCount, locale),
      helper: t("escalatedHelper"),
      accent: summary.escalatedCount > 0 ? "danger" : "default",
    },
    {
      label: t("resolved"),
      value: formatNumberLocalized(summary.resolvedCount, locale),
      helper: t("resolvedHelper"),
      accent: "success",
    },
  ];

  return <AdminStatGrid items={items} columns={4} />;
}
