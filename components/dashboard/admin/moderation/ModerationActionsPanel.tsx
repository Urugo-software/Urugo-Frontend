import { Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import type {
  ModerationDecisionAction,
  PropertyModerationReport,
} from "@/data/admin-moderation-fixtures";

interface Props {
  report: PropertyModerationReport;
  onSelectAction: (action: ModerationDecisionAction) => void;
}

export function ModerationActionsPanel({ report, onSelectAction }: Props) {
  const t = useTranslations("admin.moderation.phase1");
  const tMod = useTranslations("admin.moderation");

  const actions: Array<{
    key: ModerationDecisionAction;
    label: string;
    disabled: boolean;
    className: string;
  }> = [
    {
      key: "DISMISS",
      label: t("actionDismiss"),
      disabled: report.status === "Dismissed" || report.lastAction === "DISMISS",
      className: "border-line bg-white text-ink hover:bg-surface",
    },
    {
      key: "REQUEST_CLARIFICATION",
      label: t("actionClarify"),
      disabled: report.lastAction === "REQUEST_CLARIFICATION" && report.status === "Under Review",
      className: "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100",
    },
    {
      key: "PAUSE_LISTING",
      label: t("actionPause"),
      disabled: report.listingStatus === "Paused" || report.listingStatus === "Removed",
      className: "border-line bg-brand text-white hover:bg-brand/90",
    },
    {
      key: "REMOVE_LISTING",
      label: t("actionRemove"),
      disabled: report.listingStatus === "Removed",
      className: "border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100",
    },
  ];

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
              disabled={action.disabled}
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
            <p className="mt-1">
              {t("emailPreviewBody", {
                landlord: report.landlordName,
                decision: report.lastAction ? report.lastAction.replace(/_/g, " ") : "Pending decision",
              })}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
