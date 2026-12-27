"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useAdminWorkspace } from "@/store/admin-workspace.store";

export function AdminRecentAuditPanel() {
  const t = useTranslations("admin.overview");
  const auditLogs = useAdminWorkspace((s) => s.auditLogs);

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-5">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">
            {t("recentAuditTitle")}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed tracking-wide text-body">{t("recentAuditSubtitle")}</p>
        </div>
        <Link
          href="/admin/audit-logs"
          className="text-xs font-semibold tracking-wide text-brand-blue hover:underline"
        >
          {t("viewAuditLogs")}
        </Link>
      </div>
      <div className="divide-y divide-line px-6">
        {auditLogs.slice(0, 5).map((entry) => (
          <div
            key={entry.id}
            className="flex flex-wrap items-center justify-between gap-3 py-3.5 text-sm tracking-wide"
          >
            <div className="min-w-0">
              <p className="font-semibold text-ink">
                {entry.action} &middot; {entry.targetLabel}
              </p>
              <p className="mt-1 text-xs leading-relaxed tracking-wide text-body">
                {entry.actorName} — {entry.reason}
              </p>
            </div>
            <span className="text-xs tracking-wide tabular-nums text-faint">
              {entry.timestamp}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
