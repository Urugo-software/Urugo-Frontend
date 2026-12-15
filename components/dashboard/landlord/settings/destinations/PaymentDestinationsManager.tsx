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
      <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink sm:text-[22px]">{t("title")}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-body">{t("subtitle")}</p>
        </div>
        <Button type="button" onClick={() => mgr.setAddOpen(true)} className="h-10 w-full shrink-0 cursor-pointer rounded-none px-4 text-[13px] font-semibold sm:w-auto">
          <Plus className="mr-1.5 size-4" />
          {t("addBtn")}
        </Button>
      </div>

      <div className="flex items-start gap-3 border border-amber-200 bg-amber-50/70 p-3.5 text-[13px] leading-relaxed text-amber-900 sm:p-4">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-700" />
        <p>{t("smsControlNotice")}</p>
      </div>

      {mgr.isLoading ? (
        <div className="space-y-3">
          <div className="h-24 animate-pulse border border-line bg-muted/40" />
          <div className="h-24 animate-pulse border border-line bg-muted/40" />
        </div>
      ) : mgr.isError ? (
        <div className="flex flex-col items-start justify-between gap-3 border border-rose-200 bg-rose-50/60 p-4 text-[13px] text-rose-800 sm:flex-row sm:items-center">
          <span>{t("errors.loadFailed")}</span>
          <Button type="button" variant="outline" size="sm" onClick={() => void mgr.refetch()} className="h-9 w-full cursor-pointer rounded-none sm:w-auto">
            <RefreshCw className="mr-1.5 size-3.5" />
            {t("retryBtn")}
          </Button>
        </div>
      ) : mgr.destinations.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-dashed border-line bg-surface/40 px-6 py-12 text-center">
          <div className="flex size-12 items-center justify-center border border-line bg-white text-body">
            <Wallet className="size-5" />
          </div>
          <p className="mt-4 text-base font-bold tracking-tight text-ink">{t("emptyTitle")}</p>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-body">{t("emptySubtitle")}</p>
          <Button type="button" onClick={() => mgr.setAddOpen(true)} className="mt-5 h-10 w-full cursor-pointer rounded-none px-5 text-[13px] font-semibold sm:w-auto">
            <Plus className="mr-1.5 size-4" />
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
