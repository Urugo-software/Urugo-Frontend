"use client";

import { useState } from "react";
import { CheckCircle2, Clock, Pencil, ShieldCheck, Star, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { LandlordPaymentDestinationDto } from "@/api/landlord-payment-destinations.api";
import { Button } from "@/components/ui/button";

interface DestinationCardProps {
  destination: LandlordPaymentDestinationDto;
  busy: boolean;
  onVerify: () => void;
  onEdit: () => void;
  onSetDefault: () => void;
  onActivate: () => void;
  onDeactivate: () => void;
  onRevoke: () => void;
}

const STATUS_STYLES = {
  ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-800",
  PENDING_VERIFICATION: "border-amber-200 bg-amber-50 text-amber-800",
  INACTIVE: "border-slate-200 bg-slate-100 text-slate-700",
  REVOKED: "border-rose-200 bg-rose-50 text-rose-700",
} as const;

export function DestinationCard({
  destination: dest, busy, onVerify, onEdit, onSetDefault, onActivate, onDeactivate, onRevoke,
}: DestinationCardProps) {
  const t = useTranslations("landlord.settings.payouts");
  const [confirmRevoke, setConfirmRevoke] = useState(false);
  const networkLabel = dest.network === "MTN_MOMO" ? t("networks.mtn") : t("networks.airtel");

  return (
    <div className="border border-line bg-white p-4 transition-colors hover:border-ink/25 sm:p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold tracking-tight text-ink">{networkLabel}</span>
            <span className="font-mono text-[13px] font-medium text-ink">{dest.maskedPhone}</span>
            <span className={`border px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[dest.status]}`}>
              {t(`status.${dest.status}`)}
            </span>
            {dest.isDefault && (
              <span className="inline-flex items-center gap-1 border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                <Star className="size-3 fill-current" />
                {t("defaultBadge")}
              </span>
            )}
          </div>
          <p className="text-[13px] text-body">
            {dest.accountHolderName}
            {dest.label ? ` · ${dest.label}` : ""}
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-faint">
            {dest.verificationLevel === "UNVERIFIED"
              ? <Clock className="size-3.5 text-amber-600" />
              : <ShieldCheck className="size-3.5 text-emerald-600" />}
            {t(`verificationLevel.${dest.verificationLevel}`)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-line/70 pt-3 sm:shrink-0 sm:border-t-0 sm:pt-0">
          {dest.status === "PENDING_VERIFICATION" && (
            <Button type="button" size="sm" onClick={onVerify} disabled={busy} className="h-9 cursor-pointer rounded-none text-xs font-semibold">
              <CheckCircle2 className="mr-1.5 size-3.5" />
              {t("actions.verifyOtp")}
            </Button>
          )}
          {dest.status === "ACTIVE" && !dest.isDefault && (
            <Button type="button" variant="outline" size="sm" onClick={onSetDefault} disabled={busy} className="h-9 cursor-pointer rounded-none text-xs font-semibold">
              {t("actions.setDefault")}
            </Button>
          )}
          {dest.status !== "REVOKED" && (
            <Button type="button" variant="outline" size="sm" onClick={onEdit} disabled={busy} className="h-9 cursor-pointer rounded-none text-xs font-semibold">
              <Pencil className="mr-1.5 size-3.5" />
              {t("actions.edit")}
            </Button>
          )}
          {dest.status === "ACTIVE" && (
            <Button type="button" variant="outline" size="sm" onClick={onDeactivate} disabled={busy} className="h-9 cursor-pointer rounded-none text-xs font-semibold">
              {t("actions.deactivate")}
            </Button>
          )}
          {dest.status === "INACTIVE" && dest.verificationLevel !== "UNVERIFIED" && (
            <Button type="button" variant="outline" size="sm" onClick={onActivate} disabled={busy} className="h-9 cursor-pointer rounded-none text-xs font-semibold">
              {t("actions.activate")}
            </Button>
          )}
          {dest.status !== "REVOKED" && !confirmRevoke && (
            <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmRevoke(true)} disabled={busy} className="h-9 cursor-pointer rounded-none text-xs font-semibold text-rose-700 hover:bg-rose-50 hover:text-rose-800">
              <Trash2 className="mr-1.5 size-3.5" />
              {t("actions.revoke")}
            </Button>
          )}
        </div>
      </div>

      {confirmRevoke && (
        <div className="mt-4 flex flex-col justify-between gap-3 border-t border-rose-200 bg-rose-50/70 p-3 text-xs leading-relaxed text-rose-900 sm:flex-row sm:items-center">
          <span>{t("revokeConfirmText")}</span>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => setConfirmRevoke(false)} className="h-8 flex-1 cursor-pointer rounded-none sm:flex-none">{t("actions.cancel")}</Button>
            <Button type="button" size="sm" onClick={() => { setConfirmRevoke(false); onRevoke(); }} disabled={busy} className="h-8 flex-1 cursor-pointer rounded-none bg-rose-600 text-white hover:bg-rose-700 sm:flex-none">{t("actions.confirmRevoke")}</Button>
          </div>
        </div>
      )}
    </div>
  );
}
