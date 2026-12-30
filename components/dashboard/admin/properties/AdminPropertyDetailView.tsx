"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { useLiveAdminPropertyDetailQuery, useToggleAdminPropertyMutation } from "@/hooks/query/admin-platform.hooks";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminShellSection } from "../shared/AdminShellSection";
import { AdminPropertyOverviewCards } from "./AdminPropertyOverviewCards";
import { AdminPropertyRelationsCards } from "./AdminPropertyRelationsCards";
import { AdminPropertyRentalHistory } from "./AdminPropertyRentalHistory";

export function AdminPropertyDetailView({ propertyId }: { propertyId: string }) {
  const t = useTranslations("admin.properties");
  const tL = useTranslations("admin.live");
  const query = useLiveAdminPropertyDetailQuery(propertyId);
  const toggleMutation = useToggleAdminPropertyMutation(propertyId);

  if (query.isLoading || query.isError || !query.data) {
    return (
      <AdminShellSection title={t("title")} description={t("description")}>
        <AdminQueryState isLoading={query.isLoading} isError={query.isError || !query.data} onRetry={() => void query.refetch()} errorTitle={tL("propertyNotFound")} />
      </AdminShellSection>
    );
  }

  const p = query.data;

  return (
    <AdminShellSection
      title={String(p.title ?? p.propety_number)}
      description={`${String(p.propety_number)} · ${String(p.district)}, ${String(p.city)}`}
      action={<StatusBadge label={p.moderationStatus} tone={getAdminStatusTone(p.moderationStatus === "ACTIVE" ? "Active" : "Suspended")} />}
    >
      <Breadcrumbs items={[{ label: t("title"), href: "/admin/properties" }, { label: String(p.propety_number) }]} />
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={toggleMutation.isPending} onClick={() => void toggleMutation.mutateAsync().then(() => toast.success(tL("visibilityToggled"))).catch((err) => toast.error(err instanceof Error ? err.message : tL("actionFailed")))} className="h-9 rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface">
          {p.isActive ? tL("deactivateListing") : tL("activateListing")}
        </Button>
        <Link href={`/admin/moderation?propertyId=${encodeURIComponent(propertyId)}`} className="inline-flex h-9 items-center border border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface">
          {tL("viewModerationReports")}
        </Link>
      </div>
      <AdminPropertyOverviewCards property={p} />
      <AdminPropertyRentalHistory property={p} />
      <AdminPropertyRelationsCards property={p} />
    </AdminShellSection>
  );
}
