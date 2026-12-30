"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  useApproveLandlordDelegationMutation,
  useLandlordDelegationRequestsQuery,
  useRejectLandlordDelegationMutation,
} from "@/hooks/query/delegations.hooks";
import { getAdminStatusTone } from "@/utils/admin-status-tone";
import {
  clearDelegationToken,
  consumeDelegationToken,
  stashDelegationToken,
} from "@/utils/delegation-token-storage";

export function LandlordDelegationReviewView({ requestId }: { requestId: string }) {
  const t = useTranslations("admin.delegations");
  const [token, setToken] = useState(() => {
    if (typeof window === "undefined") return "";
    const hash = window.location.hash;
    const fromHash = hash.startsWith("#") ? (new URLSearchParams(hash.slice(1)).get("token")?.trim() ?? "") : "";
    if (fromHash) {
      stashDelegationToken(requestId, fromHash);
      return fromHash;
    }
    return consumeDelegationToken(requestId);
  });
  const [note, setNote] = useState("");
  const reqQuery = useLandlordDelegationRequestsQuery();
  const approveMut = useApproveLandlordDelegationMutation();
  const rejectMut = useRejectLandlordDelegationMutation();

  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash.startsWith("#")) return;
    // Scrub fragment immediately so raw token never lingers in browser history or analytics.
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }, []);

  const request = (reqQuery.data ?? []).find((r) => r.id === requestId);
  const doneCleanup = () => {
    clearDelegationToken();
    setToken("");
  };

  if (reqQuery.isLoading) return <p className="p-4 text-xs text-body">Loading...</p>;
  if (reqQuery.isError || !request) {
    return (
      <div className="space-y-3 border border-line bg-white p-5 text-xs shadow-2xs">
        <p className="font-semibold text-ink">Delegation request not found or not accessible.</p>
        <Link href="/landlord/delegations" className="inline-flex h-8 items-center border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-surface">{t("tabRequests")}</Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-ink">{t("landlordTitle")}</h1>
          <p className="font-mono text-xs text-body">{request.id}</p>
        </div>
        <StatusBadge label={request.status} tone={getAdminStatusTone(request.status === "APPROVED" ? "Active" : request.status === "PENDING" ? "Pending" : "Suspended")} />
      </div>

      <div className="space-y-3 border border-line bg-white p-5 text-xs shadow-2xs">
        <p><span className="text-body">{t("permissionLabel")}: </span><span className="font-semibold text-ink">{request.permission}</span></p>
        <p><span className="text-body">{t("scopeTypeLabel")}: </span><span className="font-semibold text-ink">{request.scopeType} {request.targetResourceId ? `(${request.targetResourceId})` : ""}</span></p>
        <p><span className="text-body">{t("grantModeLabel")}: </span><span className="font-semibold text-ink">{request.grantMode} · {t("usesValue", { used: 0, max: request.requestedMaxUses })}</span></p>
        <p><span className="text-body">{t("reasonLabel")}: </span><span className="text-ink">{request.reason}</span></p>
        <p className="text-body">{t("approvalExpiresAt", { date: new Date(request.approvalExpiresAt).toLocaleString() })}</p>

        {request.status === "PENDING" ? (
          <div className="space-y-2 border-t border-line pt-3">
            <p className="border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] text-amber-900">{t("approvalWarning")}</p>
            <input value={token} onChange={(e) => setToken(e.target.value)} placeholder={t("tokenLabel")} className="h-9 w-full border border-line px-2.5 text-xs text-ink" />
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("rejectNotePlaceholder")} className="h-9 w-full border border-line px-2.5 text-xs text-ink" />
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" disabled={approveMut.isPending || !token.trim()} onClick={() => void approveMut.mutateAsync({ requestId: request.id, token: token.trim() }).then(() => { doneCleanup(); toast.success("Approved"); }).catch((e) => toast.error(e instanceof Error ? e.message : "Failed"))} className="h-9 rounded-none border-line bg-white px-4 text-xs font-semibold text-ink hover:bg-surface">{t("approve")}</Button>
              <Button type="button" variant="outline" disabled={rejectMut.isPending || !token.trim()} onClick={() => void rejectMut.mutateAsync({ requestId: request.id, token: token.trim(), note: note.trim() || undefined }).then(() => { doneCleanup(); toast.success("Rejected"); }).catch((e) => toast.error(e instanceof Error ? e.message : "Failed"))} className="h-9 rounded-none border-line bg-white px-4 text-xs text-body hover:bg-surface">{t("reject")}</Button>
            </div>
          </div>
        ) : null}
      </div>

      <Link href="/landlord/delegations" className="inline-flex h-8 items-center border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-surface">{t("tabRequests")}</Link>
    </div>
  );
}
