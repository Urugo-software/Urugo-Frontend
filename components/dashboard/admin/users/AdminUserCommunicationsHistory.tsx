import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { ApiAdminCommunicationRowDto } from "@/lib/api/admin-user-profile.api";

export function AdminUserCommunicationsHistory({ items }: { items: ApiAdminCommunicationRowDto[] }) {
  const t = useTranslations("admin.userProfile");

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="border-b border-line px-5 py-3.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("historyTitle", { count: items.length })}</h3>
      </div>
      <div className="divide-y divide-line">
        {items.length === 0 ? (
          <p className="p-5 text-xs text-body">{t("emptyHistory")}</p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="space-y-1 px-5 py-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge label={item.channel} tone={item.channel === "EMAIL" ? "info" : "neutral"} />
                  <StatusBadge label={item.status} tone={item.status === "ACCEPTED" ? "success" : item.status === "FAILED" ? "danger" : item.status === "UNKNOWN" ? "warning" : "neutral"} />
                  <span className="font-semibold text-ink">{item.recipient}</span>
                </div>
                <span className="tabular-nums text-body">{new Date(item.createdAt).toLocaleString()}</span>
              </div>
              {item.subject ? <p className="font-medium text-ink">{item.subject}</p> : null}
              <p className="text-body">{item.messagePreview}</p>
              <p className="text-[11px] text-faint">
                {item.sentBy} · {item.provider}{item.failureReason ? ` · ${item.failureReason}` : ""}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
