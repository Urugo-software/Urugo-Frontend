"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { useAdminBanUserMutation, useAdminUnbanUserMutation } from "@/hooks/query/admin-platform.hooks";
import { useAdminUserCommunicationsQuery, useAdminUserFullProfileQuery } from "@/hooks/query/admin-user-profile.hooks";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { hasSessionPermission } from "@/utils/admin-permissions";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminQueryState } from "../shared/AdminQueryState";
import { AdminReasonModal } from "../shared/AdminReasonModal";
import { AdminShellSection } from "../shared/AdminShellSection";
import { AdminUserCommunicationsHistory } from "./AdminUserCommunicationsHistory";
import { AdminUserContactPanel } from "./AdminUserContactPanel";
import { AdminUserProfileSections } from "./AdminUserProfileSections";
import { AdminUserRelationsSections } from "./AdminUserRelationsSections";

export function AdminUserDetailView({ userId }: { userId: string }) {
  const t = useTranslations("admin.users");
  const tL = useTranslations("admin.live");
  const session = useAuthSession();
  const profileQuery = useAdminUserFullProfileQuery(userId);
  const canMessage = hasSessionPermission(session.data, "users.message");
  const commQuery = useAdminUserCommunicationsQuery(userId, canMessage);
  const banMutation = useAdminBanUserMutation(userId);
  const unbanMutation = useAdminUnbanUserMutation(userId);
  const [banOpen, setBanOpen] = useState(false);

  if (profileQuery.isLoading || profileQuery.isError || !profileQuery.data) {
    return (
      <AdminShellSection title={t("title")} description={t("description")}>
        <AdminQueryState isLoading={profileQuery.isLoading} isError={profileQuery.isError || !profileQuery.data} onRetry={() => void profileQuery.refetch()} errorTitle={tL("userNotFound")} />
      </AdminShellSection>
    );
  }

  const profile = profileQuery.data;
  const isStaff = ["SUPER_ADMIN", "BUSINESS", "DEVELOPER"].includes(profile.account.role);
  const statusLabel = profile.account.banned ? "Suspended" : profile.account.isActive ? "Active" : "Disabled";

  return (
    <AdminShellSection
      title={profile.identity.name}
      description={`${profile.identity.email} · ${profile.account.role}`}
      action={<StatusBadge label={statusLabel} tone={getAdminStatusTone(statusLabel)} />}
    >
      <Breadcrumbs items={[{ label: t("title"), href: "/admin/users" }, { label: profile.identity.name }]} />
      <AdminUserProfileSections profile={profile} />
      {!isStaff ? (
        <div className="flex flex-wrap gap-2">
          {profile.account.banned ? (
            <Button type="button" variant="outline" disabled={unbanMutation.isPending} onClick={() => void unbanMutation.mutateAsync().then(() => toast.success(tL("userUnbanned"))).catch((err) => toast.error(err instanceof Error ? err.message : tL("actionFailed")))} className="h-9 rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface">
              {tL("unbanUser")}
            </Button>
          ) : (
            <Button type="button" variant="outline" onClick={() => setBanOpen(true)} className="h-9 rounded-none border-rose-300 bg-white px-4 text-xs font-semibold text-rose-700 hover:bg-rose-50">
              {tL("banUser")}
            </Button>
          )}
        </div>
      ) : (
        <p className="text-xs text-body">{tL("staffBanBlocked")}</p>
      )}
      {canMessage ? <AdminUserContactPanel userId={userId} email={profile.identity.email} phoneNumber={profile.identity.phoneNumber} /> : null}
      {canMessage ? <AdminUserCommunicationsHistory items={commQuery.data ?? []} /> : null}
      <AdminUserRelationsSections profile={profile} />
      <AdminReasonModal
        open={banOpen}
        onClose={() => setBanOpen(false)}
        title={`${tL("banUser")}: ${profile.identity.name}`}
        description={tL("banConfirmDesc")}
        hideEvidence
        isDestructive
        confirmLabel={tL("banUser")}
        onSubmitAction={(values) => {
          void banMutation.mutateAsync(values.reason).then(() => toast.success(tL("userBanned"))).catch((err) => toast.error(err instanceof Error ? err.message : tL("actionFailed")));
        }}
      />
    </AdminShellSection>
  );
}
