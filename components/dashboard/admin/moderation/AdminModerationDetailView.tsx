"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import toast from "react-hot-toast";
import { ShieldAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { EmptyStateBox } from "@/components/shared/EmptyStateBox";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { ModerationDecisionAction } from "@/data/admin-moderation-fixtures";
import {
  applyModerationDecision,
  getModerationReportsSnapshot,
  subscribeModerationReports,
} from "@/data/admin-moderation-store";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import { AdminReasonModal } from "../shared/AdminReasonModal";
import { AdminShellSection } from "../shared/AdminShellSection";
import { ModerationActionsPanel } from "./ModerationActionsPanel";
import { ModerationPropertyCard } from "./ModerationPropertyCard";
import { ModerationRelatedSection } from "./ModerationRelatedSection";

export function AdminModerationDetailView({ reportId }: { reportId: string }) {
  const t = useTranslations("admin.moderation");
  const tP = useTranslations("admin.moderation.phase1");
  const reports = useSyncExternalStore(
    subscribeModerationReports,
    getModerationReportsSnapshot,
    getModerationReportsSnapshot,
  );
  const [selectedAction, setSelectedAction] = useState<ModerationDecisionAction | null>(null);

  const report = reports.find((r) => r.id === reportId);
  if (!report) {
    return (
      <AdminShellSection title={t("title")} description={t("description")}>
        <EmptyStateBox
          icon={ShieldAlert}
          title={t("notFoundTitle")}
          description={t("notFoundDesc")}
          action={
            <Link href="/admin/moderation" className="border border-line bg-brand px-4 py-2 text-xs font-semibold text-white">
              {tP("backToQueue")}
            </Link>
          }
        />
      </AdminShellSection>
    );
  }

  const otherReports = reports.filter((r) => r.propertyId === report.propertyId && r.id !== report.id);
  const actionLabels: Record<ModerationDecisionAction, string> = {
    DISMISS: tP("actionDismiss"),
    REQUEST_CLARIFICATION: tP("actionClarify"),
    PAUSE_LISTING: tP("actionPause"),
    REMOVE_LISTING: tP("actionRemove"),
  };

  return (
    <AdminShellSection
      title={`${report.id} · ${report.propertyTitle}`}
      description={`${report.category} · ${report.propertyLocation}`}
      action={<StatusBadge label={report.status} tone={getAdminStatusTone(report.status)} />}
    >
      <Breadcrumbs items={[{ label: t("title"), href: "/admin/moderation" }, { label: report.id }]} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <ModerationPropertyCard report={report} />

          <section className="border border-line bg-white shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-6 py-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tP("reportInfoTitle")}</h3>
              {report.isPossibleDuplicate ? (
                <StatusBadge label={tP("duplicateBadge")} tone="warning" />
              ) : null}
            </div>
            <dl className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
              <div className="text-sm"><dt className="text-xs text-faint">{t("colId")}</dt><dd className="mt-1 font-semibold tabular-nums text-ink">{report.id}</dd></div>
              <div className="text-sm"><dt className="text-xs text-faint">{tP("colCategory")}</dt><dd className="mt-1 font-semibold text-ink">{report.category}</dd></div>
              <div className="text-sm"><dt className="text-xs text-faint">{t("createdLabel")}</dt><dd className="mt-1 font-semibold tabular-nums text-ink">{report.submittedAt}</dd></div>
              <div className="text-sm"><dt className="text-xs text-faint">{t("colReporter")}</dt><dd className="mt-1 font-semibold text-ink">{report.reporterLabel}</dd></div>
              <div className="text-sm sm:col-span-2">
                <dt className="text-xs text-faint">{tP("descriptionLabel")}</dt>
                <dd className="mt-1 leading-relaxed text-body">{report.description}</dd>
              </div>
            </dl>
          </section>

          <ModerationActionsPanel report={report} onSelectAction={setSelectedAction} />
        </div>

        <ModerationRelatedSection report={report} otherReports={otherReports} />
      </div>

      <AdminReasonModal
        open={Boolean(selectedAction)}
        onClose={() => setSelectedAction(null)}
        title={selectedAction ? `${actionLabels[selectedAction]}: ${report.id}` : ""}
        description={t("decisionDesc")}
        consequenceWarning={selectedAction === "REMOVE_LISTING" ? tP("removeWarning") : undefined}
        confirmLabel={t("applyDecision")}
        isDestructive={selectedAction === "REMOVE_LISTING"}
        onSubmitAction={(values) => {
          if (!selectedAction) return;
          applyModerationDecision({ reportId: report.id, action: selectedAction, reason: values.reason });
          toast.success(tP("simulatedToast"));
        }}
      />
    </AdminShellSection>
  );
}
