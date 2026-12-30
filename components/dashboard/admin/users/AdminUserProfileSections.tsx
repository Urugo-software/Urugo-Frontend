import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { ApiAdminUserFullProfileDto } from "@/lib/api/admin-user-profile.api";

function getInitials(name: string): string {
  return name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? "").join("") || "?";
}

export function AdminUserProfileSections({ profile }: { profile: ApiAdminUserFullProfileDto }) {
  const t = useTranslations("admin.userProfile");
  const { identity, account } = profile;
  const location = [identity.sector, identity.district, identity.province, identity.city].filter(Boolean).join(", ");

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("identityTitle")}</h3></div>
        <div className="space-y-3 p-5 text-sm">
          <div className="flex items-center gap-3 pb-2">
            {identity.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={identity.image} alt={identity.name} className="size-12 shrink-0 border border-line object-cover" />
            ) : (
              <div aria-hidden="true" className="grid size-12 shrink-0 place-items-center border border-line bg-surface text-sm font-bold text-ink">
                {getInitials(identity.name)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{identity.name}</p>
              <p className="truncate font-mono text-xs text-body">{identity.id}</p>
            </div>
          </div>
          <div className="flex justify-between gap-3"><span className="text-body">{t("email")}</span><span className="min-w-0 truncate font-medium text-ink">{identity.email || t("unavailable")}</span></div>
          <div className="flex justify-between gap-3"><span className="text-body">{t("phone")}</span><span className="font-medium text-ink">{identity.phoneNumber || t("unavailable")}</span></div>
          <div className="flex justify-between gap-3"><span className="text-body">{t("location")}</span><span className="text-right text-ink">{location || t("unavailable")}</span></div>
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-5 py-3.5"><h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("accountTitle")}</h3></div>
        <div className="space-y-2.5 p-5 text-sm">
          <div className="flex justify-between gap-3"><span className="text-body">{t("primaryRole")}</span><span className="font-semibold text-ink">{account.role}</span></div>
          <div className="flex justify-between gap-3"><span className="text-body">{t("emailVerified")}</span><StatusBadge label={account.emailVerified ? t("yes") : t("no")} tone={account.emailVerified ? "success" : "warning"} /></div>
          <div className="flex justify-between gap-3"><span className="text-body">{t("phoneVerified")}</span><span className="text-xs text-body">{account.phoneVerified === null ? t("unavailable") : account.phoneVerified ? t("yes") : t("no")}</span></div>
          <div className="flex justify-between gap-3"><span className="text-body">{t("registered")}</span><span className="tabular-nums text-xs text-ink">{new Date(account.createdAt).toLocaleString()}</span></div>
          <div className="flex justify-between gap-3"><span className="text-body">{t("lastLogin")}</span><span className="tabular-nums text-xs text-ink">{account.lastLogin ? new Date(account.lastLogin).toLocaleString() : t("never")}</span></div>
          {account.banReason ? <div className="flex justify-between gap-3"><span className="text-body">{t("banReason")}</span><span className="text-xs font-medium text-rose-700">{account.banReason}</span></div> : null}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {account.customerRoles.map((r) => <StatusBadge key={r} label={r} tone="neutral" />)}
            {account.staffRoles.map((r) => <StatusBadge key={r.id} label={r.name} tone="info" />)}
          </div>
        </div>
      </section>
    </div>
  );
}
