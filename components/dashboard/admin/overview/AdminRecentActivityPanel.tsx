import Link from "next/link";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import {
  ADMIN_RECENT_PROPERTIES,
  ADMIN_RECENT_USERS,
} from "@/data/admin-overview-fixtures";
import { getAdminStatusTone } from "@/utils/admin-status-tone";

export function AdminRecentActivityPanel() {
  const t = useTranslations("admin.overview.recentActivity");

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="border-b border-line px-6 py-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("title")}</h3>
        <p className="mt-1.5 text-sm leading-relaxed tracking-wide text-body">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 divide-y divide-line md:grid-cols-2 md:divide-x md:divide-y-0">
        <div className="p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-faint">
              {t("usersHeading")}
            </h4>
            <Link href="/admin/users" className="text-xs font-semibold tracking-wide text-brand-blue hover:underline">
              {t("viewUsers")}
            </Link>
          </div>
          <div className="divide-y divide-line">
            {ADMIN_RECENT_USERS.map((u) => (
              <div key={u.id} className="flex items-center justify-between gap-3 py-3 text-sm tracking-wide">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{u.name}</p>
                  <p className="mt-0.5 text-xs tracking-wide tabular-nums text-body">{u.role} &middot; {u.registeredAt}</p>
                </div>
                <StatusBadge label={u.status} tone={getAdminStatusTone(u.status)} />
              </div>
            ))}
          </div>
        </div>

        <div className="p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-faint">
              {t("propertiesHeading")}
            </h4>
            <Link href="/admin/properties" className="text-xs font-semibold tracking-wide text-brand-blue hover:underline">
              {t("viewProperties")}
            </Link>
          </div>
          <div className="divide-y divide-line">
            {ADMIN_RECENT_PROPERTIES.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm tracking-wide">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{p.title}</p>
                  <p className="mt-0.5 text-xs tracking-wide tabular-nums text-body">{p.district} &middot; {p.listedAt}</p>
                </div>
                <StatusBadge label={p.status} tone={getAdminStatusTone(p.status)} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
