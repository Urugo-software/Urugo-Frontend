import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/config";
import { formatNumberLocalized } from "@/i18n/formatting";
import type { AdminUserRecord } from "@/types/admin";
import { AdminStatGrid, type AdminStatCardItem } from "../shared/AdminStatGrid";

export function AdminUsersStats({ users }: { users: readonly AdminUserRecord[] }) {
  const t = useTranslations("admin.users.stats");
  const locale = useLocale() as AppLocale;

  const landlords = users.filter((u) => u.role === "LANDLORD").length;
  const renters = users.filter((u) => u.role === "RENTER").length;
  const active = users.filter((u) => u.status === "Active").length;
  const suspended = users.filter((u) => u.status === "Suspended").length;

  const items: AdminStatCardItem[] = [
    { label: t("totalUsers"), value: formatNumberLocalized(users.length, locale), helper: t("totalUsersHelper") },
    { label: t("landlords"), value: formatNumberLocalized(landlords, locale), helper: t("landlordsHelper") },
    { label: t("renters"), value: formatNumberLocalized(renters, locale), helper: t("rentersHelper") },
    { label: t("activeUsers"), value: formatNumberLocalized(active, locale), helper: t("activeUsersHelper"), accent: "success" },
    { label: t("suspendedUsers"), value: formatNumberLocalized(suspended, locale), helper: t("suspendedUsersHelper"), accent: suspended > 0 ? "danger" : "default" },
  ];

  return <AdminStatGrid items={items} columns={5} />;
}
