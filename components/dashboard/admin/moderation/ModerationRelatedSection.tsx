import Link from "next/link";
import { FileText, Image as ImageIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AdminModerationReportDetailDto } from "@/lib/api/admin-moderation.api";
import {
  REPORT_CATEGORY_LABELS,
  REPORT_STATUS_LABELS,
  formatModerationActionLabel,
  formatModerationDateTime,
  mapEvidenceUrl,
} from "@/utils/admin-moderation";
import { getAdminStatusTone } from "@/utils/admin-status-tone";

export function ModerationRelatedSection({ report }: { report: AdminModerationReportDetailDto }) {
  const t = useTranslations("admin.moderation.phase1");
  const evidence = report.evidenceUrls.map(mapEvidenceUrl);

  return (
    <div className="space-y-6">
      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-6 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("evidenceTitle")}</h3>
        </div>
        <div className="p-6">
          {evidence.length === 0 ? (
            <p className="text-sm text-body">{t("noEvidence")}</p>
          ) : (
            <ul className="divide-y divide-line">
              {evidence.map((ev) => (
                <li key={ev.id} className="flex items-center gap-3 py-2.5 text-sm">
                  {ev.fileType === "image" ? <ImageIcon aria-hidden="true" className="size-4 text-faint" /> : <FileText aria-hidden="true" className="size-4 text-faint" />}
                  <a href={ev.url} target="_blank" rel="noopener noreferrer" className="text-brand-blue hover:underline">{ev.label}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-6 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("clarificationsTitle")}</h3>
        </div>
        <div className="divide-y divide-line px-6">
          {report.clarifications.length === 0 ? (
            <p className="py-5 text-sm text-body">{t("noClarifications")}</p>
          ) : report.clarifications.map((c) => (
            <div key={c.id} className="space-y-1.5 py-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge label={c.status} tone={getAdminStatusTone(c.status)} />
                <span className="tabular-nums text-faint">{t("dueLabel")}: {formatModerationDateTime(c.dueAt)}</span>
              </div>
              <p className="leading-relaxed text-body">{c.requestReason}</p>
              {c.landlordResponse ? (
                <p className="border-l-2 border-brand-blue pl-2.5 text-ink"><span className="font-semibold">{t("landlordResponseLabel")}:</span> {c.landlordResponse}</p>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-6 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("otherReportsTitle")}</h3>
        </div>
        <div className="divide-y divide-line px-6">
          {report.otherReports.length === 0 ? (
            <p className="py-5 text-sm text-body">{t("noOtherReports")}</p>
          ) : report.otherReports.map((other) => (
            <div key={other.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div className="min-w-0">
                <Link href={`/admin/moderation/${encodeURIComponent(other.id)}`} className="font-semibold text-brand-blue hover:underline">{other.reportCode}</Link>
                <p className="mt-0.5 text-xs text-body">{REPORT_CATEGORY_LABELS[other.category]} &middot; {other.reporterLabel}{other.isPossibleDuplicate ? ` · ${t("duplicateBadge")}` : ""}</p>
              </div>
              <StatusBadge label={REPORT_STATUS_LABELS[other.status]} tone={getAdminStatusTone(REPORT_STATUS_LABELS[other.status])} />
            </div>
          ))}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-6 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("historyTitle")}</h3>
        </div>
        <div className="divide-y divide-line px-6">
          {report.audits.length === 0 ? <p className="py-5 text-sm text-body">{t("noHistory")}</p> : report.audits.map((h) => (
            <div key={h.id} className="py-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-ink">{formatModerationActionLabel(h.action)}</span>
                <span className="text-xs tabular-nums text-faint">{formatModerationDateTime(h.createdAt)}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-body">{h.actor?.name ?? "System"}{h.reason ? ` — ${h.reason}` : ""}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border border-line bg-white shadow-2xs">
        <div className="border-b border-line px-6 py-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{t("propertyEventsTitle")}</h3>
        </div>
        <div className="divide-y divide-line px-6">
          {report.propertyModerationEvents.length === 0 ? <p className="py-5 text-sm text-body">{t("noPropertyEvents")}</p> : report.propertyModerationEvents.map((ev) => (
            <div key={ev.id} className="py-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-ink">{formatModerationActionLabel(ev.action)}</span>
                <span className="text-xs tabular-nums text-faint">{formatModerationDateTime(ev.createdAt)}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-body">{ev.previousModerationStatus} → {ev.newModerationStatus} · {ev.actor?.name ?? "System"} — {ev.reason}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
