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
    <div className="border border-line bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-ink">{networkLabel}</span>
            <span className="font-mono text-xs text-ink">{dest.maskedPhone}</span>
            <span className={`border px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLES[dest.status]}`}>
              {t(`status.${dest.status}`)}
            </span>
            {dest.isDefault && (
              <span className="inline-flex items-center gap-1 border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                <Star className="h-3 w-3 fill-current" />
                {t("defaultBadge")}
              </span>
            )}
          </div>
          <p className="text-xs text-body">
            {dest.accountHolderName}
            {dest.label ? ` · ${dest.label}` : ""}
          </p>
          <p className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            {dest.verificationLevel === "UNVERIFIED"
              ? <Clock className="h-3.5 w-3.5 text-amber-600" />
              : <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />}
            {t(`verificationLevel.${dest.verificationLevel}`)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {dest.status === "PENDING_VERIFICATION" && (
            <Button type="button" size="sm" onClick={onVerify} disabled={busy} className="cursor-pointer rounded-none">
              <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
              {t("actions.verifyOtp")}
            </Button>
          )}
          {dest.status === "ACTIVE" && !dest.isDefault && (
            <Button type="button" variant="outline" size="sm" onClick={onSetDefault} disabled={busy} className="cursor-pointer rounded-none">
              {t("actions.setDefault")}
            </Button>
          )}
          {dest.status !== "REVOKED" && (
            <Button type="button" variant="outline" size="sm" onClick={onEdit} disabled={busy} className="cursor-pointer rounded-none">
              <Pencil className="mr-1 h-3.5 w-3.5" />
              {t("actions.edit")}
            </Button>
          )}
          {dest.status === "ACTIVE" && (
            <Button type="button" variant="outline" size="sm" onClick={onDeactivate} disabled={busy} className="cursor-pointer rounded-none">
              {t("actions.deactivate")}
            </Button>
          )}
          {dest.status === "INACTIVE" && dest.verificationLevel !== "UNVERIFIED" && (
            <Button type="button" variant="outline" size="sm" onClick={onActivate} disabled={busy} className="cursor-pointer rounded-none">
              {t("actions.activate")}
            </Button>
          )}
          {dest.status !== "REVOKED" && !confirmRevoke && (
            <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmRevoke(true)} disabled={busy} className="cursor-pointer rounded-none text-rose-700 hover:bg-rose-50 hover:text-rose-800">
              <Trash2 className="mr-1 h-3.5 w-3.5" />
              {t("actions.revoke")}
            </Button>
          )}
        </div>
      </div>

      {confirmRevoke && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-rose-200 bg-rose-50/70 p-2.5 text-xs text-rose-900">
          <span>{t("revokeConfirmText")}</span>
          <div className="flex gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => setConfirmRevoke(false)} className="h-7 cursor-pointer rounded-none">{t("actions.cancel")}</Button>
            <Button type="button" size="sm" onClick={() => { setConfirmRevoke(false); onRevoke(); }} disabled={busy} className="h-7 cursor-pointer rounded-none bg-rose-600 text-white hover:bg-rose-700">{t("actions.confirmRevoke")}</Button>
          </div>
        </div>
      )}
    </div>
  );
}
