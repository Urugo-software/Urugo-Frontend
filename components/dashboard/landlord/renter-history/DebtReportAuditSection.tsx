import { useLocale, useTranslations } from "next-intl";
import type { DebtReportAuditLogDto } from "@/api/renter-history.api";
import type { AppLocale } from "@/i18n/config";
import { formatDateLocalized } from "@/i18n/formatting";

export function DebtReportAuditSection({ logs }: { logs?: DebtReportAuditLogDto[] }) {
  const t = useTranslations("landlord.renterHistory.live");
  const locale = useLocale() as AppLocale;
  if (!logs || logs.length === 0) return null;

  function formatActionLabel(action: string): string {
    const key = `auditActions.${action}`;
    return t.has(key) ? t(key) : action.replace(/_/g, " ").toLowerCase();
  }

  return (
    <section className="space-y-3 border border-line bg-white p-6 shadow-2xs">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("auditHeading")}</h2>
      <ul className="space-y-2 text-xs">
        {logs.map((log) => (
          <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2 last:border-0">
            <span className="font-semibold text-ink">
              {formatActionLabel(log.action)}{log.reason ? ` — ${log.reason}` : ""}
            </span>
            <span className="text-faint">{formatDateLocalized(log.createdAt, locale)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
