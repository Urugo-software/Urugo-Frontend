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

const FOCUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-1";
const DISABLED = "disabled:cursor-not-allowed disabled:border-line disabled:bg-surface disabled:text-faint disabled:opacity-80";

export function ModerationActionsPanel({ report, isPending, onSelectAction }: Props) {
  const t = useTranslations("admin.moderation.phase1");
  const tMod = useTranslations("admin.moderation");
  const modStatus = report.property.moderationStatus;
  const isTerminal = report.status === "DISMISSED" || report.status === "RESOLVED";
  const hasPendingClarification = report.clarifications.some((c) => c.status === "PENDING");

  const actions: Array<{
    key: PanelModerationAction;
    label: string;
    disabled: boolean;
    variant: "default" | "outline";
    className: string;
  }> = [
    {
      key: "MARK_UNDER_REVIEW",
      label: t("actionReview"),
      disabled: report.status === "UNDER_REVIEW" || isTerminal,
      variant: "outline",
      className: "border-line bg-white text-ink hover:bg-surface hover:text-ink active:bg-line/40",
    },
    {
      key: "ESCALATE",
      label: t("actionEscalate"),
      disabled: report.status === "ESCALATED" || isTerminal,
      variant: "outline",
      className: "border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 hover:text-amber-950 active:bg-amber-200",
    },
    {
      key: "DISMISS",
      label: t("actionDismiss"),
      disabled: isTerminal,
      variant: "outline",
      className: "border-line bg-white text-ink hover:bg-surface hover:text-ink active:bg-line/40",
    },
    {
      key: "REQUEST_CLARIFICATION",
      label: t("actionClarify"),
      disabled: isTerminal || hasPendingClarification,
      variant: "outline",
      className: "border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 hover:text-amber-950 active:bg-amber-200",
    },
    {
      key: "PAUSE_LISTING",
      label: t("actionPause"),
      disabled: isTerminal || modStatus === "PAUSED" || modStatus === "REMOVED",
      variant: "default",
      className: "border border-brand bg-brand text-white hover:bg-brand/90 hover:text-white active:bg-brand/80 active:text-white focus-visible:text-white",
    },
    {
      key: "REMOVE_LISTING",
      label: t("actionRemove"),
      disabled: isTerminal || modStatus === "REMOVED",
      variant: "outline",
      className: "border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100 hover:text-rose-950 active:bg-rose-200",
    },
  ];

  if (modStatus === "PAUSED" || modStatus === "REMOVED") {
    actions.push({
      key: "RESTORE_LISTING",
      label: t("actionRestore"),
      disabled: false,
      variant: "outline",
      className: "border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100 hover:text-emerald-950 active:bg-emerald-200 sm:col-span-2",
    });
  }

  return (
    <section className="border border-line bg-white shadow-2xs">
      <div className="border-b border-line px-6 py-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-faint">{tMod("actionsTitle")}</h3>
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {actions.map((action) => (
            <Button
              key={action.key}
              type="button"
              variant={action.variant}
              disabled={action.disabled || isPending}
              onClick={() => onSelectAction(action.key)}
              className={`h-10 cursor-pointer rounded-none text-xs font-semibold transition-colors ${FOCUS} ${DISABLED} ${action.className}`}
            >
              {action.label}
            </Button>
          ))}
        </div>
        {hasPendingClarification && !isTerminal ? (
          <p className="mt-3 text-xs leading-relaxed text-faint">{t("pendingClarificationHint")}</p>
        ) : null}
      </div>
    </section>
  );
}
