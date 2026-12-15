"use client";

import { Plus, RefreshCw, ShieldAlert, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { usePaymentDestinationsManager } from "@/hooks/usePaymentDestinationsManager";
import { AddDestinationModal } from "./AddDestinationModal";
import { DestinationCard } from "./DestinationCard";
import { EditDestinationModal } from "./EditDestinationModal";
import { VerifyDestinationModal } from "./VerifyDestinationModal";

export function PaymentDestinationsManager({ onSave }: { onSave?: () => void }) {
  const t = useTranslations("landlord.settings.payouts");
  const mgr = usePaymentDestinationsManager(onSave);

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-ink">{t("title")}</h3>
          <p className="mt-1 text-xs text-body">{t("subtitle")}</p>
        </div>
        <Button type="button" onClick={() => mgr.setAddOpen(true)} className="cursor-pointer rounded-none">
          <Plus className="mr-1.5 h-4 w-4" />
          {t("addBtn")}
        </Button>
      </div>

      <div className="flex items-start gap-2.5 border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <p>{t("smsControlNotice")}</p>
      </div>

      {mgr.isLoading ? (
        <div className="space-y-3">
          <div className="h-24 animate-pulse border border-line bg-muted/40" />
          <div className="h-24 animate-pulse border border-line bg-muted/40" />
        </div>
      ) : mgr.isError ? (
        <div className="flex items-center justify-between border border-rose-200 bg-rose-50/60 p-4 text-xs text-rose-800">
          <span>{t("errors.loadFailed")}</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void mgr.refetch()} className="cursor-pointer rounded-none">
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            {t("retryBtn")}
          </Button>
        </div>
      ) : mgr.destinations.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-dashed border-line bg-surface/40 px-6 py-10 text-center">
          <Wallet className="h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-semibold text-ink">{t("emptyTitle")}</p>
          <p className="mt-1 max-w-md text-xs text-body">{t("emptySubtitle")}</p>
          <Button type="button" onClick={() => mgr.setAddOpen(true)} className="mt-4 cursor-pointer rounded-none">
            <Plus className="mr-1.5 h-4 w-4" />
            {t("addFirstBtn")}
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {mgr.destinations.map((dest) => (
            <DestinationCard
              key={dest.id}
              destination={dest}
              busy={mgr.busyId === dest.id}
              onVerify={() => mgr.openVerify(dest)}
              onEdit={() => mgr.setEditing(dest)}
              onSetDefault={() => void mgr.runLifecycleAction(dest.id, "default")}
              onActivate={() => void mgr.runLifecycleAction(dest.id, "activate")}
              onDeactivate={() => void mgr.runLifecycleAction(dest.id, "deactivate")}
              onRevoke={() => void mgr.runLifecycleAction(dest.id, "revoke")}
            />
          ))}
        </div>
      )}

      {mgr.addOpen && (
        <AddDestinationModal isSubmitting={mgr.isCreating} onClose={() => mgr.setAddOpen(false)} onSubmit={mgr.handleCreate} />
      )}
      {mgr.editing && (
        <EditDestinationModal
          destination={mgr.editing}
          isSubmitting={mgr.isUpdating}
          onClose={() => mgr.setEditing(null)}
          onSubmit={(payload) => mgr.handleUpdate(mgr.editing!.id, payload)}
        />
      )}
      {mgr.verifying && (
        <VerifyDestinationModal
          destination={mgr.verifying}
          error={mgr.verifyError}
          remainingAttempts={mgr.remainingAttempts}
          resendCooldownSeconds={mgr.resendCooldownSeconds}
          challengeExpired={mgr.challengeExpired}
          isVerifying={mgr.isVerifying}
          isResending={mgr.isResending}
          onClose={mgr.closeVerify}
          onVerify={mgr.handleVerify}
          onResend={mgr.handleResend}
        />
      )}
    </div>
  );
}
