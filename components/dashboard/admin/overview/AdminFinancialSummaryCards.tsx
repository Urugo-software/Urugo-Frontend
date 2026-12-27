import { useLocale, useTranslations } from "next-intl";
import {
  ADMIN_WALLET_BY_RANGE,
  type AdminOverviewDateRange,
} from "@/data/admin-overview-fixtures";
import type { AppLocale } from "@/i18n/config";
import { formatRwfLocalized } from "@/i18n/formatting";
import { AdminStatGrid, type AdminStatCardItem } from "../shared/AdminStatGrid";

interface Props {
  dateRange: AdminOverviewDateRange;
}

export function AdminFinancialSummaryCards({ dateRange }: Props) {
  const t = useTranslations("admin.overview.wallet");
  const locale = useLocale() as AppLocale;
  const wallet = ADMIN_WALLET_BY_RANGE[dateRange];

  const items: AdminStatCardItem[] = [
    { label: t("totalEarned"), value: formatRwfLocalized(wallet.totalEarnedRwf, locale), helper: t("earnedHelper") },
    { label: t("totalWithdrawn"), value: formatRwfLocalized(wallet.totalWithdrawnRwf, locale), helper: t("withdrawnHelper") },
    { label: t("availableBalance"), value: formatRwfLocalized(wallet.availableBalanceRwf, locale), helper: t("availableHelper"), accent: "success" },
  ];

  return (
    <section aria-labelledby="admin-wallet-heading" className="space-y-4">
      <h3 id="admin-wallet-heading" className="text-xs font-semibold uppercase tracking-wider text-faint">
        {t("title")}
      </h3>
      <AdminStatGrid items={items} columns={3} />
    </section>
  );
}
