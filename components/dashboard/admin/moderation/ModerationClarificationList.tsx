import { FileText, Image as ImageIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { AdminModerationReportDetailDto } from "@/lib/api/admin-moderation.api";
import { formatModerationDateTime, mapEvidenceUrl } from "@/utils/admin-moderation";
import { getAdminStatusTone } from "@/utils/admin-status-tone";

type ClarificationItem = AdminModerationReportDetailDto["clarifications"][number];

interface ModerationClarificationListProps {
  clarifications: ClarificationItem[];
}

export function ModerationClarificationList({ clarifications }: ModerationClarificationListProps) {
  const t = useTranslations("admin.moderation.phase1");

  if (clarifications.length === 0) {
    return <p className="py-5 text-sm text-body">{t("noClarifications")}</p>;
  }

  return (
    <div className="divide-y divide-line">
      {clarifications.map((c) => {
        const responseEvidence = (c.responseEvidenceUrls ?? []).map(mapEvidenceUrl);
        return (
          <div key={c.id} className="space-y-2 py-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <StatusBadge label={c.status} tone={getAdminStatusTone(c.status)} />
              <span className="tabular-nums text-faint">
                {t("dueLabel")}: {formatModerationDateTime(c.dueAt)}
              </span>
            </div>
            <p className="leading-relaxed text-body">{c.requestReason}</p>
            {c.landlordResponse ? (
              <div className="space-y-1.5 border-l-2 border-brand-blue pl-2.5">
                <p className="text-ink">
                  <span className="font-semibold">{t("landlordResponseLabel")}:</span>{" "}
                  {c.landlordResponse}
                </p>
                {c.submittedAt ? (
                  <p className="tabular-nums text-faint">
                    {t("submittedLabel")}: {formatModerationDateTime(c.submittedAt)}
                    {c.reviewedAt ? ` · ${t("reviewedLabel")}: ${formatModerationDateTime(c.reviewedAt)}` : ""}
                  </p>
                ) : null}
              </div>
            ) : null}
            {responseEvidence.length > 0 ? (
              <div className="space-y-1 pt-1">
                <p className="font-semibold text-faint">{t("responseEvidenceLabel")}</p>
                <ul className="space-y-1">
                  {responseEvidence.map((ev) => (
                    <li key={ev.id} className="flex items-center gap-2">
                      {ev.fileType === "image" ? (
                        <ImageIcon aria-hidden="true" className="size-3.5 text-faint" />
                      ) : (
                        <FileText aria-hidden="true" className="size-3.5 text-faint" />
                      )}
                      <a
                        href={ev.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-blue hover:underline"
                      >
                        {ev.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
