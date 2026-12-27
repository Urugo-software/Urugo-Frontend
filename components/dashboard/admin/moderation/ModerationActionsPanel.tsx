import { Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type {
  AdminModerationReportDetailDto,
  ApiModerationDecisionAction,
} from "@/lib/api/admin-moderation.api";

export type PanelModerationAction = ApiModerationDecisionAction | "RESTORE_LISTING";

interface Props {
  report: AdminModerationReportDetailDto;
  isPending: boolean;
  onSelectAction: (action: PanelModerationAction) => void;
}

export function ModerationActionsPanel({ report, isPending, onSelectAction }: Props) {
  const t = useTranslations("admin.moderation.phase1");
  const tMod = useTranslations("admin.moderation");
  const modStatus = report.property.moderationStatus;
  const isTerminal = report.status === "DISMISSED" || report.status === "RESOLVED";

  const actions: Array<{ key: PanelModerationAction; label: string; disabled: boolean; className: string }> = [
    {
      key: "MARK_UNDER_REVIEW",
      label: t("actionReview"),
      disabled: report.status === "UNDER_REVIEW" || isTerminal,
      className: "border-line bg-white text-ink hover:bg-surface",
    },
    {
      key: "ESCALATE",
      label: t("actionEscalate"),
      disabled: report.status === "ESCALATED" || isTerminal,
      className: "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100",
    },
    {
      key: "DISMISS",
      label: t("actionDismiss"),
      disabled: isTerminal,
      className: "border-line bg-white text-ink hover:bg-surface",
    },
    {
      key: "REQUEST_CLARIFICATION",
      label: t("actionClarify"),
      disabled: isTerminal,
      className: "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100",
    },
    {
      key: "PAUSE_LISTING",
      label: t("actionPause"),
      disabled: isTerminal || modStatus === "PAUSED" || modStatus === "REMOVED",
      className: "border-line bg-brand text-white hover:bg-brand/90",
    },
    {
      key: "REMOVE_LISTING",
      label: t("actionRemove"),
      disabled: isTerminal || modStatus === "REMOVED",
      className: "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100",
    },
  ];

  if (modStatus === "PAUSED" || modStatus === "REMOVED") {
    actions.push({
      key: "RESTORE_LISTING",
      label: t("actionRestore"),
      disabled: false,
      className: "border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 sm:col-span-2",
    });
  }

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="border-b border-line px-6 py-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tMod("actionsTitle")}</h3>
      </div>
      <div className="space-y-4 p-6">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {actions.map((action) => (
            <Button
              key={action.key}
              type="button"
              variant="outline"
              disabled={action.disabled || isPending}
              onClick={() => onSelectAction(action.key)}
              className={`h-10 cursor-pointer rounded-none text-xs font-semibold ${action.className}`}
            >
              {action.label}
            </Button>
          ))}
        </div>

        <div className="flex items-start gap-2.5 border border-line bg-surface/60 p-3.5 text-xs leading-relaxed text-body">
          <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-blue" />
          <div>
            <p className="font-semibold text-ink">{t("emailPreviewTitle")}</p>
            <p className="mt-1">{t("emailPreviewBody", { landlord: report.property.landlord.name })}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
