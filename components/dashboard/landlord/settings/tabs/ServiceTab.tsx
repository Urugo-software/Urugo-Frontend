"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { Building2, Check, ShieldCheck } from "lucide-react";
import { ModalDialog } from "@/components/shared/ModalDialog";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { useAdminWorkspace } from "@/store/admin-workspace.store";
import { useLandlordWorkspace } from "@/store/landlord-workspace.store";
import type { LandlordServiceMode } from "@/types/landlord";
import { AUTH_SESSION_QUERY_KEY, saveLandlordPlan } from "@/services/auth.service";
import { useAuthSession } from "@/hooks/query/useAuthSession";
import type { LandlordPlan } from "@/types/auth";
import { toLandlordServiceMode } from "@/mappers/landlord-plan.mapper";

const FEATURE_KEYS = ["f1", "f2", "f3", "f4", "f5"] as const;

export function ServiceTab({ onSave }: { onSave: () => void }) {
  const t = useTranslations("landlord.settings.service");
  const { serviceMode, setServiceMode } = useLandlordWorkspace();
  const queryClient = useQueryClient();
  const authSession = useAuthSession();
  const planMutation = useMutation({ mutationFn: saveLandlordPlan });
  const [pendingMode, setPendingMode] = useState<LandlordServiceMode | null>(
    null,
  );

  const servicePlans: Array<{
    mode: LandlordServiceMode;
    title: string;
    subtitle: string;
    features: string[];
    icon: typeof Building2;
  }> = [
    {
      mode: "listing_only",
      title: t("listingOnlyTitle"),
      subtitle: t("listingOnlySubtitle"),
      icon: Building2,
      features: FEATURE_KEYS.map((k) => t(`listingOnlyFeatures.${k}`)),
    },
    {
      mode: "managed",
      title: t("managedTitle"),
      subtitle: t("managedSubtitle"),
      icon: ShieldCheck,
      features: FEATURE_KEYS.map((k) => t(`managedFeatures.${k}`)),
    },
  ];

  const selectedPlan = authSession.data?.selectedLandlordPlan;
  const currentMode: LandlordServiceMode =
    toLandlordServiceMode(selectedPlan) ?? serviceMode;

  const applyMode = async (mode: LandlordServiceMode) => {
    const plan: LandlordPlan = mode === "listing_only" ? "LISTING_ONLY" : "MANAGED_PLAN";
    try {
      const user = await planMutation.mutateAsync(plan);
      queryClient.setQueryData(AUTH_SESSION_QUERY_KEY, user);
      setServiceMode(mode);
      if (user?.id) {
        useAdminWorkspace.getState().invalidateStaleServiceModeApprovals(user.id, mode);
      }
      toast.success(t("planSaved"));
      onSave();
      setPendingMode(null);
    } catch {
      toast.error(t("planSaveFailed"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-line pb-5">
        <h2 className="text-xl font-bold tracking-tight text-ink sm:text-[22px]">{t("title")}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-body">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {servicePlans.map(({ mode, title, subtitle, features, icon: Icon }) => {
          const isCurrent = currentMode === mode;
          return (
            <div
              key={mode}
              className={`flex flex-col justify-between space-y-6 border p-5 transition-colors sm:p-6 ${
                isCurrent
                  ? "border-brand-blue bg-brand-tint/20 shadow-2xs"
                  : "border-line bg-white hover:border-ink/25"
              }`}
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex items-center gap-3">
                    <div className={`flex size-10 shrink-0 items-center justify-center border ${isCurrent ? "border-brand-blue/30 bg-white text-brand-blue" : "border-line bg-surface/60 text-ink"}`}>
                      <Icon aria-hidden="true" className="size-4.5" />
                    </div>
                    <h3 className="text-base font-bold tracking-tight text-ink">{title}</h3>
                  </div>
                  {isCurrent && <StatusBadge label={t("activePlanBadge")} tone="success" />}
                </div>

                <p className="text-[13px] leading-relaxed text-body">{subtitle}</p>

                <ul className="space-y-2.5 border-t border-line pt-4">
                  {features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink">
                      <Check aria-hidden="true" className="mt-1 size-3.5 shrink-0 text-emerald-600" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                type="button"
                variant={isCurrent ? "outline" : "default"}
                disabled={isCurrent || planMutation.isPending || authSession.isPending}
                onClick={() => setPendingMode(mode)}
                className="h-10 w-full cursor-pointer rounded-none text-[13px] font-semibold"
              >
                {isCurrent ? t("currentlyActive") : mode === "managed" ? t("upgradeBtn") : t("switchListingOnlyBtn")}
              </Button>
            </div>
          );
        })}
      </div>

      <ModalDialog
        open={pendingMode !== null}
        onClose={() => setPendingMode(null)}
        title={pendingMode === "managed" ? t("upgradeModalTitle") : t("switchModalTitle")}
        description={pendingMode === "managed" ? t("upgradeModalDesc") : t("switchModalDesc")}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => setPendingMode(null)} className="h-10 w-full cursor-pointer rounded-none sm:w-auto">
              {t("cancel")}
            </Button>
            <Button type="button" onClick={() => pendingMode && void applyMode(pendingMode)} disabled={planMutation.isPending} className="h-10 w-full cursor-pointer rounded-none sm:w-auto">
              {planMutation.isPending ? t("savingPlan") : t("confirmChange")}
            </Button>
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-body">{t("modalNote")}</p>
      </ModalDialog>
    </div>
  );
}
