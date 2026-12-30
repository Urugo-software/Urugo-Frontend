"use client";

import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { AlertCircle, ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  useModerationDecisionMutation,
  useModerationReportDetailQuery,
  useRestoreModeratedPropertyMutation,
} from "@/hooks/query/admin-moderation.hooks";
import { REPORT_CATEGORY_LABELS, REPORT_STATUS_LABELS, formatModerationDateTime } from "@/utils/admin-moderation";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminReasonModal } from "../shared/AdminReasonModal";
import { AdminShellSection } from "../shared/AdminShellSection";
import { ModerationActionsPanel, type PanelModerationAction } from "./ModerationActionsPanel";
import { ModerationPropertyCard } from "./ModerationPropertyCard";
import { ModerationRelatedSection } from "./ModerationRelatedSection";

export function AdminModerationDetailView({ reportId }: { reportId: string }) {
  const t = useTranslations("admin.moderation");
  const tP = useTranslations("admin.moderation.phase1");
  const { data: report, isLoading, isError, refetch } = useModerationReportDetailQuery(reportId);
  const decisionMutation = useModerationDecisionMutation(reportId);
  const restoreMutation = useRestoreModeratedPropertyMutation(reportId);
  const [selectedAction, setSelectedAction] = useState<PanelModerationAction | null>(null);

  if (isLoading) {
    return (
      <AdminShellSection title={t("title")} description={t("description")}>
        <div className="border border-line bg-white p-10 text-center text-sm text-body">{tP("loadingLabel")}</div>
      </AdminShellSection>
    );
  }

  if (isError || !report) {
    return (
      <AdminShellSection title={t("title")} description={t("description")}>
        <EmptyStateBox
          icon={isError ? AlertCircle : ShieldAlert}
          title={isError ? tP("errorTitle") : t("notFoundTitle")}
          description={isError ? tP("errorDesc") : t("notFoundDesc")}
          action={
            isError
              ? <Button type="button" onClick={() => void refetch()} className="rounded-none bg-brand text-xs text-white">{tP("retryAction")}</Button>
              : <Link href="/admin/moderation" className="border border-line bg-brand px-4 py-2 text-xs font-semibold text-white">{tP("backToQueue")}</Link>
          }
        />
      </AdminShellSection>
    );
  }

  const actionLabels: Record<PanelModerationAction, string> = {
    MARK_UNDER_REVIEW: tP("actionReview"),
    ESCALATE: tP("actionEscalate"),
    DISMISS: tP("actionDismiss"),
    REQUEST_CLARIFICATION: tP("actionClarify"),
    PAUSE_LISTING: tP("actionPause"),
    REMOVE_LISTING: tP("actionRemove"),
    RESTORE_LISTING: tP("actionRestore"),
  };
  const statusLabel = REPORT_STATUS_LABELS[report.status];
  const isPending = decisionMutation.isPending || restoreMutation.isPending;

  return (
    <AdminShellSection
      title={`${report.reportCode} · ${report.property.title}`}
      description={`${REPORT_CATEGORY_LABELS[report.category]} · ${report.property.district}, ${report.property.city}`}
      action={<StatusBadge label={statusLabel} tone={getAdminStatusTone(statusLabel)} />}
    >
      <Breadcrumbs items={[{ label: t("title"), href: "/admin/moderation" }, { label: report.reportCode }]} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <ModerationPropertyCard property={report.property} />
          <section className="border border-line bg-white shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-6 py-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tP("reportInfoTitle")}</h3>
              {report.isPossibleDuplicate ? <StatusBadge label={tP("duplicateBadge")} tone="warning" /> : null}
            </div>
            <dl className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
              <div className="text-sm"><dt className="text-xs text-faint">{t("colId")}</dt><dd className="mt-1 font-semibold tabular-nums text-ink">{report.reportCode}</dd></div>
              <div className="text-sm"><dt className="text-xs text-faint">{tP("colCategory")}</dt><dd className="mt-1 font-semibold text-ink">{REPORT_CATEGORY_LABELS[report.category]}</dd></div>
              <div className="text-sm"><dt className="text-xs text-faint">{t("createdLabel")}</dt><dd className="mt-1 font-semibold tabular-nums text-ink">{formatModerationDateTime(report.createdAt)}</dd></div>
              <div className="text-sm"><dt className="text-xs text-faint">{t("colReporter")}</dt><dd className="mt-1 font-semibold text-ink">{report.reporterLabel}</dd></div>
              {report.unitId ? <div className="text-sm sm:col-span-2"><dt className="text-xs text-faint">{tP("reportedUnitLabel")}</dt><dd className="mt-1 font-semibold tabular-nums text-ink">{report.unitId}</dd></div> : null}
              <div className="text-sm sm:col-span-2"><dt className="text-xs text-faint">{tP("descriptionLabel")}</dt><dd className="mt-1 leading-relaxed text-body">{report.description}</dd></div>
            </dl>
          </section>
          <ModerationActionsPanel report={report} isPending={isPending} onSelectAction={setSelectedAction} />
        </div>
        <ModerationRelatedSection report={report} />
      </div>
      <AdminReasonModal
        open={Boolean(selectedAction)}
        onClose={() => setSelectedAction(null)}
        title={selectedAction ? `${actionLabels[selectedAction]}: ${report.reportCode}` : ""}
        description={selectedAction === "REQUEST_CLARIFICATION" ? tP("clarifyDialogDesc") : t("decisionDesc")}
        reasonLabel={selectedAction === "REQUEST_CLARIFICATION" ? tP("clarifyMessageLabel") : undefined}
        reasonPlaceholder={selectedAction === "REQUEST_CLARIFICATION" ? tP("clarifyMessagePlaceholder") : undefined}
        hideEvidence
        consequenceWarning={selectedAction === "REMOVE_LISTING" ? tP("removeWarning") : selectedAction === "RESTORE_LISTING" ? tP("restoreWarning") : undefined}
        confirmLabel={t("applyDecision")}
        isDestructive={selectedAction === "REMOVE_LISTING"}
        onSubmitAction={(values) => {
          if (!selectedAction || isPending) return;
          const run = selectedAction === "RESTORE_LISTING"
            ? restoreMutation.mutateAsync({ propertyId: report.property.id, reason: values.reason, sourceReportId: report.id })
            : decisionMutation.mutateAsync({ action: selectedAction, reason: values.reason });
          void run.then(() => toast.success(tP("actionAppliedToast"))).catch((err) => toast.error(err instanceof Error ? err.message : t("updatedToast")));
        }}
      />
    </AdminShellSection>
  );
}
