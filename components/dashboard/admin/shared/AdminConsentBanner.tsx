"use client";

import toast from "react-hot-toast";
import { ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import { toLandlordServiceMode } from "@/mappers/landlord-plan.mapper";
import { useAdminWorkspace } from "@/store/admin-workspace.store";
import { filterActionablePartyConsents } from "@/utils/admin-approvals";

interface AdminConsentBannerProps {
  party: "landlord" | "renter";
}

export function AdminConsentBanner({ party }: AdminConsentBannerProps) {
  const t = useTranslations("admin.partyConsent");
  const tCommon = useTranslations("admin.common");
  const { data: session } = useAuthSession();
  const approvals = useAdminWorkspace((s) => s.approvals);
  const users = useAdminWorkspace((s) => s.users);
  const respond = useAdminWorkspace((s) => s.respondToApprovalRequest);

  const currentServiceMode =
    party === "landlord"
      ? toLandlordServiceMode(session?.selectedLandlordPlan)
      : null;
  const pending = filterActionablePartyConsents(approvals, {
    party,
    currentUserId: session?.id ?? null,
    currentServiceMode,
    users,
  });

  if (pending.length === 0) return null;

  const handleDecision = (requestId: string, decision: "Approved" | "Rejected") => {
    try {
      respond({ requestId, party, decision, currentServiceMode });
      toast.success(
        decision === "Approved" ? t("approvedToast") : t("rejectedToast"),
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : tCommon("actionFailed"),
      );
    }
  };

  return (
    <section
      aria-label={t("sectionTitle")}
      className="space-y-3 border border-brand-blue/30 bg-brand-tint/40 p-4 shadow-2xs"
    >
      <div className="flex items-center gap-2">
        <ShieldCheck aria-hidden="true" className="size-4 text-brand-blue" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
          {t("sectionTitle")} ({pending.length})
        </h3>
      </div>

      <div className="space-y-3">
        {pending.map((req) => (
          <div
            key={req.id}
            className="flex flex-col justify-between gap-3 border border-line bg-white p-4 sm:flex-row sm:items-center"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-brand-blue">{req.id}</span>
                <StatusBadge label="Pending" tone="warning" />
              </div>
              <p className="text-sm font-bold text-ink">{req.title}</p>
              <p className="text-xs text-body">{req.payload.summary}</p>
              <p className="text-xs text-faint">
                {t("reasonPrefix")}: {req.reason}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleDecision(req.id, "Rejected")}
                className="h-9 rounded-none border-line px-3.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                {t("decline")}
              </Button>
              <Button
                type="button"
                onClick={() => handleDecision(req.id, "Approved")}
                className="h-9 rounded-none bg-brand-blue px-3.5 text-xs font-semibold text-white hover:bg-brand-deep"
              >
                {t("approve")}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
