import Link from "next/link";
import { FileText, Image as ImageIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { PropertyModerationReport } from "@/data/admin-moderation-fixtures";
import { getAdminStatusTone } from "@/utils/admin-status-tone";

interface Props {
  report: PropertyModerationReport;
  otherReports: PropertyModerationReport[];
}

export function ModerationRelatedSection({ report, otherReports }: Props) {
  const t = useTranslations("admin.moderation.phase1");

  return (
    <div className="space-y-6">
      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-6 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("evidenceTitle")}</h3>
        </div>
        <div className="p-6">
          {report.evidence.length === 0 ? (
            <p className="text-sm text-body">{t("noEvidence")}</p>
          ) : (
            <ul className="divide-y divide-line">
              {report.evidence.map((ev) => (
                <li key={ev.id} className="flex items-center gap-3 py-2.5 text-sm text-ink">
                  {ev.fileType === "image" ? <ImageIcon aria-hidden="true" className="size-4 text-faint" /> : <FileText aria-hidden="true" className="size-4 text-faint" />}
                  <span>{ev.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-6 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("otherReportsTitle")}</h3>
        </div>
        <div className="divide-y divide-line px-6">
          {otherReports.length === 0 ? (
            <p className="py-5 text-sm text-body">{t("noOtherReports")}</p>
          ) : (
            otherReports.map((other) => (
              <div key={other.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <Link href={`/admin/moderation/${encodeURIComponent(other.id)}`} className="font-semibold text-brand-blue hover:underline">
                    {other.id}
                  </Link>
                  <p className="mt-0.5 text-xs text-body">
                    {other.category} &middot; {other.reporterLabel}
                    {other.isPossibleDuplicate ? ` · ${t("duplicateBadge")}` : ""}
                  </p>
                </div>
                <StatusBadge label={other.status} tone={getAdminStatusTone(other.status)} />
              </div>
            ))
          )}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-6 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("historyTitle")}</h3>
        </div>
        <div className="divide-y divide-line px-6">
          {report.history.length === 0 ? (
            <p className="py-5 text-sm text-body">{t("noHistory")}</p>
          ) : (
            report.history.map((h) => (
              <div key={h.id} className="py-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-ink">{h.action.replace(/_/g, " ")}</span>
                  <span className="text-xs tabular-nums text-faint">{h.timestamp}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-body">{h.actorName} — {h.reason}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
