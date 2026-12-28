import { CheckCircle2, FileText, Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { LandlordClarificationDto } from "@/lib/api/landlord-clarifications.api";
import {
  canRespondToClarification,
  formatClarificationDate,
  getEffectiveClarificationStatus,
  isClarificationStatusTone,
} from "@/utils/landlord-clarifications";
import { ClarificationResponseForm } from "./ClarificationResponseForm";

interface ClarificationDetailCardProps {
  item: LandlordClarificationDto;
  isSubmitting: boolean;
  onSubmitResponse: (payload: { clarificationId: string; response: string; files: File[] }) => Promise<void>;
}

export function ClarificationDetailCard({
  item,
  isSubmitting,
  onSubmitResponse,
}: ClarificationDetailCardProps) {
  const t = useTranslations("landlord.clarifications");
  const effectiveStatus = getEffectiveClarificationStatus(item.status, item.dueAt);
  const canRespond = canRespondToClarification(item.status, item.dueAt);

  return (
    <section className="space-y-4 border border-line bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div className="min-w-0">
          <h3 className="text-base font-bold text-ink">{item.property.title}</h3>
          <p className="mt-1 text-xs text-body">
            {item.property.propety_number} &middot; {t(`categories.${item.report.category}`)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge label={t(`moderationStatus.${item.property.moderationStatus}`)} tone={item.property.moderationStatus === "ACTIVE" ? "success" : item.property.moderationStatus === "PAUSED" ? "warning" : "danger"} />
          <StatusBadge label={t(`status.${effectiveStatus}`)} tone={isClarificationStatusTone(effectiveStatus)} />
        </div>
      </div>

      <p className="text-xs text-faint">{t(`moderationHelp.${item.property.moderationStatus}`)}</p>

      <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
        <div className="border border-line bg-surface/50 px-3 py-2">
          <span className="text-faint">{t("requestedLabel")}: </span>
          <span className="font-semibold tabular-nums text-ink">{formatClarificationDate(item.createdAt)}</span>
        </div>
        <div className="border border-line bg-surface/50 px-3 py-2">
          <span className="text-faint">{t("deadlineLabel")}: </span>
          <span className="font-semibold tabular-nums text-ink">{formatClarificationDate(item.dueAt)}</span>
        </div>
      </div>

      <div className="border border-line bg-surface/40 p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-faint">{t("adminMessageTitle")}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-ink">{item.requestReason}</p>
      </div>

      {canRespond ? (
        <ClarificationResponseForm clarificationId={item.id} isSubmitting={isSubmitting} onSubmit={onSubmitResponse} />
      ) : effectiveStatus === "EXPIRED" ? (
        <div className="flex items-start gap-2.5 border border-line bg-surface/60 p-3.5 text-xs leading-relaxed text-body">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-faint" />
          <p>{t("expiredNotice")}</p>
        </div>
      ) : (
        <div className="space-y-3 border-t border-line pt-4">
          <div className="flex items-start gap-2.5 border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p>{effectiveStatus === "REVIEWED" ? t("reviewedNotice") : t("submittedNotice")}</p>
          </div>
          {item.landlordResponse ? (
            <div>
              <p className="text-xs font-semibold text-faint">{t("yourResponseTitle")}{item.submittedAt ? ` · ${t("submittedAtLabel")} ${formatClarificationDate(item.submittedAt)}` : ""}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink">{item.landlordResponse}</p>
            </div>
          ) : null}
          {item.responseEvidenceUrls.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {item.responseEvidenceUrls.map((url, idx) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 border border-line bg-surface/50 px-2.5 py-1.5 text-xs font-medium text-brand-blue hover:underline">
                    <FileText aria-hidden="true" className="size-3.5" />
                    <span>{t("evidenceFile", { index: idx + 1 })}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      )}
    </section>
  );
}
