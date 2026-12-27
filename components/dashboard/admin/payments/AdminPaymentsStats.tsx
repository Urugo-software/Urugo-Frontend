import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatNumberLocalized, formatRwfLocalized } from "@/i18n/formatting";
import type { AdminPaymentRecord } from "@/types/admin";
import { AdminStatGrid, type AdminStatCardItem } from "../shared/AdminStatGrid";

export function AdminPaymentsStats({ payments }: { payments: readonly AdminPaymentRecord[] }) {
  const t = useTranslations("admin.payments.stats");
  const locale = useLocale() as AppLocale;

  const successful = payments.filter((p) => p.status === "Successful");
  const successfulVolume = successful.reduce((sum, p) => sum + p.amountRwf, 0);
  const pendingCount = payments.filter((p) => p.status === "Pending").length;
  const failedCount = payments.filter((p) => p.status === "Failed").length;
  const refundedCount = payments.filter((p) => p.status === "Refunded").length;
  const cancelledCount = payments.filter((p) => p.status === "Cancelled").length;

  const items: AdminStatCardItem[] = [
    { label: t("successfulVolume"), value: formatRwfLocalized(successfulVolume, locale), helper: t("successfulVolumeHelper"), accent: "success" },
    { label: t("pending"), value: formatNumberLocalized(pendingCount, locale), helper: t("pendingHelper"), accent: pendingCount > 0 ? "warning" : "default" },
    { label: t("successful"), value: formatNumberLocalized(successful.length, locale), helper: t("successfulHelper"), accent: "success" },
    { label: t("failed"), value: formatNumberLocalized(failedCount, locale), helper: t("failedHelper", { cancelled: cancelledCount }), accent: failedCount > 0 ? "danger" : "default" },
    { label: t("refunded"), value: formatNumberLocalized(refundedCount, locale), helper: t("refundedHelper") },
  ];

  return <AdminStatGrid items={items} columns={5} />;
}
